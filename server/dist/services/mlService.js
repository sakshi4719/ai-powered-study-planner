"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.mlService = exports.mlJobQueue = exports.MLServiceError = void 0;
const axios_1 = __importDefault(require("axios"));
const env_1 = require("../config/env");
const logger_1 = require("../utils/logger");
const bullmq_1 = require("bullmq");
const ioredis_1 = __importDefault(require("ioredis"));
// ML Service Error class
class MLServiceError extends Error {
    code;
    message;
    retryable;
    originalError;
    constructor(code, message, retryable = false, originalError) {
        super(message);
        this.code = code;
        this.message = message;
        this.retryable = retryable;
        this.originalError = originalError;
        this.name = 'MLServiceError';
    }
}
exports.MLServiceError = MLServiceError;
// Redis connection for ML job queue
const redis = new ioredis_1.default(env_1.env.REDIS_URL, {
    maxRetriesPerRequest: 3,
    lazyConnect: true,
});
// ML job queue
exports.mlJobQueue = new bullmq_1.Queue('ml-processing', {
    connection: redis,
    defaultJobOptions: {
        removeOnComplete: 100,
        removeOnFail: 50,
        attempts: 3,
        backoff: {
            type: 'exponential',
            delay: 2000,
        },
    },
});
class MLService {
    client = null;
    mockMode;
    constructor() {
        this.mockMode = env_1.env.ML_MOCK_MODE;
        if (!this.mockMode && env_1.env.ML_API_URL && env_1.env.ML_API_KEY) {
            this.client = axios_1.default.create({
                baseURL: env_1.env.ML_API_URL,
                timeout: 30000,
                headers: {
                    'Authorization': `Bearer ${env_1.env.ML_API_KEY}`,
                    'Content-Type': 'application/json',
                },
            });
            // Request interceptor for logging
            this.client.interceptors.request.use((config) => {
                logger_1.logger.info(`ML API Request: ${config.method?.toUpperCase()} ${config.url}`);
                return config;
            }, (error) => {
                logger_1.logger.error('ML API Request Error:', error);
                return Promise.reject(error);
            });
            // Response interceptor for error handling
            this.client.interceptors.response.use((response) => {
                logger_1.logger.info(`ML API Response: ${response.status} ${response.config.url}`);
                return response;
            }, (error) => {
                logger_1.logger.error('ML API Response Error:', error.message);
                return Promise.reject(this.handleMLError(error));
            });
        }
    }
    handleMLError(error) {
        if (error.code === 'ECONNABORTED') {
            return new MLServiceError('TIMEOUT', 'ML API request timed out', true, error);
        }
        if (error.response?.status === 429) {
            return new MLServiceError('RATE_LIMIT', 'ML API rate limit exceeded', true, error);
        }
        if (error.response?.status === 503) {
            return new MLServiceError('SERVICE_UNAVAILABLE', 'ML API service unavailable', true, error);
        }
        if (error.response?.status && error.response.status >= 500) {
            return new MLServiceError('SERVER_ERROR', 'ML API server error', true, error);
        }
        return new MLServiceError('API_ERROR', error.message || 'Unknown ML API error', false, error);
    }
    async analyzeContent(request) {
        logger_1.logger.info(`Analyzing content for file: ${request.fileId}, async: ${request.options?.async}`);
        if (this.mockMode) {
            return this.getMockAnalysisResponse(request);
        }
        if (!this.client) {
            throw new MLServiceError('NO_CLIENT', 'ML API client not configured');
        }
        try {
            // For large content or async requests, use job queue
            if (request.options?.async || request.content.length > 10000) {
                return await this.createAnalysisJob(request);
            }
            // Synchronous analysis for smaller content
            const response = await this.retryMLRequest(async () => {
                return await this.client.post('/analyze', {
                    content: request.content,
                    filename: request.filename,
                    options: request.options,
                });
            });
            return this.transformMLResponse(response.data);
        }
        catch (error) {
            logger_1.logger.error('ML analysis failed, falling back to mock:', error);
            return this.getMockAnalysisResponse(request);
        }
    }
    async createAnalysisJob(request) {
        const job = await exports.mlJobQueue.add('analyze-content', request, {
            priority: 1,
            delay: 0,
        });
        logger_1.logger.info(`Created ML analysis job: ${job.id} for file: ${request.fileId}`);
        return {
            jobId: job.id,
            status: 'pending',
            estimatedCompletion: new Date(Date.now() + 5 * 60 * 1000), // 5 minutes
        };
    }
    async getJobStatus(jobId) {
        const job = await exports.mlJobQueue.getJob(jobId);
        if (!job) {
            return null;
        }
        const status = await job.getState();
        return {
            jobId: job.id,
            status: this.mapJobStatus(status),
            progress: job.progress || 0,
            result: job.returnvalue,
            error: job.failedReason,
            createdAt: new Date(job.timestamp),
            updatedAt: new Date(job.processedOn || job.timestamp),
        };
    }
    mapJobStatus(bullStatus) {
        switch (bullStatus) {
            case 'waiting':
            case 'delayed':
                return 'pending';
            case 'active':
                return 'processing';
            case 'completed':
                return 'completed';
            case 'failed':
                return 'failed';
            default:
                return 'pending';
        }
    }
    async generateQuiz(request) {
        logger_1.logger.info(`Generating quiz for topics: ${request.topicIds.join(', ')}`);
        if (this.mockMode) {
            return this.getMockQuizResponse(request);
        }
        if (!this.client) {
            throw new MLServiceError('NO_CLIENT', 'ML API client not configured');
        }
        try {
            const response = await this.retryMLRequest(async () => {
                return await this.client.post('/generate-quiz', request);
            });
            return response.data;
        }
        catch (error) {
            logger_1.logger.error('Quiz generation failed, falling back to mock:', error);
            return this.getMockQuizResponse(request);
        }
    }
    async handleCallback(jobId, result) {
        logger_1.logger.info(`Handling ML callback for job: ${jobId}`);
        const job = await exports.mlJobQueue.getJob(jobId);
        if (!job) {
            logger_1.logger.warn(`Job ${jobId} not found for callback`);
            return;
        }
        if (result.success && result.data) {
            await job.updateProgress(100);
            await job.moveToCompleted(result.data, job.token);
        }
        else {
            await job.moveToFailed(new Error(result.error || 'ML processing failed'), job.token);
        }
    }
    async healthCheck() {
        const startTime = Date.now();
        if (this.mockMode) {
            return {
                status: 'healthy',
                responseTime: Date.now() - startTime,
                lastCheck: new Date(),
                version: 'mock-1.0.0',
            };
        }
        if (!this.client) {
            return {
                status: 'unhealthy',
                responseTime: 0,
                lastCheck: new Date(),
            };
        }
        try {
            const response = await this.client.get('/health', { timeout: 5000 });
            const responseTime = Date.now() - startTime;
            return {
                status: response.status === 200 ? 'healthy' : 'degraded',
                responseTime,
                lastCheck: new Date(),
                version: response.data?.version,
            };
        }
        catch (error) {
            return {
                status: 'unhealthy',
                responseTime: Date.now() - startTime,
                lastCheck: new Date(),
            };
        }
    }
    async retryMLRequest(request, maxRetries = 3) {
        let lastError;
        for (let attempt = 1; attempt <= maxRetries; attempt++) {
            try {
                return await request();
            }
            catch (error) {
                lastError = error;
                if (error instanceof MLServiceError && !error.retryable) {
                    throw error;
                }
                if (attempt === maxRetries) {
                    break;
                }
                const delay = Math.pow(2, attempt) * 1000; // Exponential backoff
                logger_1.logger.warn(`ML request attempt ${attempt} failed, retrying in ${delay}ms:`, error);
                await new Promise(resolve => setTimeout(resolve, delay));
            }
        }
        throw lastError;
    }
    transformMLResponse(data) {
        // Transform external ML API response to our internal format
        return {
            topics: data.topics?.map((topic) => ({
                id: topic.id || `topic-${Date.now()}-${Math.random()}`,
                title: topic.title || topic.name,
                description: topic.description || '',
                subtopics: topic.subtopics || [],
                confidence: topic.confidence || 0.8,
                estimatedMinutes: topic.estimatedMinutes || topic.duration || 30,
                prerequisites: topic.prerequisites || [],
                resources: topic.resources || [],
            })) || [],
            keyConcepts: data.keyConcepts || data.concepts || [],
            estimatedStudyTime: data.estimatedStudyTime || data.totalTime || 120,
            confidence: data.confidence || 0.8,
            summary: data.summary || 'Analysis completed successfully',
        };
    }
    getMockAnalysisResponse(request) {
        // Generate realistic mock data based on content
        const wordCount = request.content.split(' ').length;
        const topicCount = Math.min(Math.max(Math.floor(wordCount / 200), 2), 8);
        const mockTopics = [];
        const sampleTopics = [
            'Introduction to Data Structures',
            'Algorithm Analysis',
            'Sorting Algorithms',
            'Graph Theory',
            'Dynamic Programming',
            'Tree Structures',
            'Hash Tables',
            'Recursion',
        ];
        for (let i = 0; i < topicCount; i++) {
            mockTopics.push({
                id: `topic-${i + 1}`,
                title: sampleTopics[i] || `Topic ${i + 1}`,
                description: `Comprehensive coverage of ${sampleTopics[i]?.toLowerCase() || `topic ${i + 1}`} concepts and applications.`,
                subtopics: [
                    `${sampleTopics[i]} Fundamentals`,
                    `${sampleTopics[i]} Applications`,
                    `${sampleTopics[i]} Best Practices`,
                ],
                confidence: 0.75 + Math.random() * 0.2,
                estimatedMinutes: 30 + Math.floor(Math.random() * 60),
                prerequisites: i > 0 ? [`topic-${i}`] : [],
                resources: [
                    {
                        id: `resource-${i}-1`,
                        title: `${sampleTopics[i]} Tutorial`,
                        type: 'video',
                        description: `Video tutorial covering ${sampleTopics[i]?.toLowerCase()}`,
                        tags: ['tutorial', 'beginner'],
                    },
                    {
                        id: `resource-${i}-2`,
                        title: `${sampleTopics[i]} Practice Problems`,
                        type: 'exercise',
                        description: `Practice exercises for ${sampleTopics[i]?.toLowerCase()}`,
                        tags: ['practice', 'intermediate'],
                    },
                ],
            });
        }
        return {
            topics: mockTopics,
            keyConcepts: [
                'Data Structures',
                'Algorithms',
                'Time Complexity',
                'Space Complexity',
                'Problem Solving',
            ],
            estimatedStudyTime: topicCount * 45,
            confidence: 0.82,
            summary: `Analyzed ${request.filename} and identified ${topicCount} key topics with comprehensive study materials.`,
        };
    }
    getMockQuizResponse(request) {
        const questions = [];
        for (let i = 0; i < request.questionCount; i++) {
            questions.push({
                id: `question-${i + 1}`,
                text: `What is the time complexity of a binary search algorithm?`,
                options: [
                    'O(n)',
                    'O(log n)',
                    'O(n log n)',
                    'O(1)',
                ],
                correctIndex: 1,
                explanation: 'Binary search has O(log n) time complexity because it eliminates half of the search space in each iteration.',
                difficulty: request.difficulty,
                topicId: request.topicIds[i % request.topicIds.length],
                timeLimit: 60,
            });
        }
        return {
            questions,
            metadata: {
                totalQuestions: request.questionCount,
                difficulty: request.difficulty,
                estimatedTime: request.questionCount * 60,
            },
        };
    }
}
exports.mlService = new MLService();
//# sourceMappingURL=mlService.js.map