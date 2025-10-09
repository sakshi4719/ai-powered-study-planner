"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.adminController = void 0;
const prisma_1 = require("@/utils/prisma");
const logger_1 = require("@/utils/logger");
const queueService_1 = require("@/services/queueService");
const env_1 = require("@/config/env");
const ioredis_1 = __importDefault(require("ioredis"));
// Redis connection for monitoring
const redis = new ioredis_1.default(env_1.env.REDIS_URL, {
    maxRetriesPerRequest: 3,
    lazyConnect: true,
});
exports.adminController = {
    /**
     * Get comprehensive system health status
     * GET /api/admin/health
     */
    async getSystemHealth(req, res) {
        try {
            const startTime = Date.now();
            // Test database connection and get metrics
            let dbStatus = 'disconnected';
            let dbResponseTime;
            let dbMetrics = { totalUsers: 0, totalFiles: 0, totalTopics: 0, totalQuizzes: 0 };
            try {
                const dbStart = Date.now();
                await prisma_1.prisma.$queryRaw `SELECT 1`;
                dbResponseTime = Date.now() - dbStart;
                dbStatus = 'connected';
                // Get database metrics
                const [userCount, fileCount, topicCount, quizCount] = await Promise.all([
                    prisma_1.prisma.user.count(),
                    prisma_1.prisma.file.count(),
                    prisma_1.prisma.topic.count(),
                    prisma_1.prisma.quiz.count(),
                ]);
                dbMetrics = {
                    totalUsers: userCount,
                    totalFiles: fileCount,
                    totalTopics: topicCount,
                    totalQuizzes: quizCount,
                };
            }
            catch (error) {
                logger_1.logger.error('Database health check failed:', error);
                dbStatus = 'disconnected';
            }
            // Test Redis connection
            let redisStatus = 'disconnected';
            let redisResponseTime;
            let redisMemory;
            try {
                const redisStart = Date.now();
                await redis.ping();
                redisResponseTime = Date.now() - redisStart;
                redisStatus = 'connected';
                const info = await redis.info('memory');
                const memoryMatch = info.match(/used_memory_human:(.+)/);
                redisMemory = memoryMatch ? memoryMatch[1].trim() : undefined;
            }
            catch (error) {
                logger_1.logger.error('Redis health check failed:', error);
                redisStatus = 'disconnected';
            }
            // Test ML API (if not in mock mode)
            let mlApiStatus = 'mock';
            let mlApiResponseTime;
            if (!env_1.env.ML_MOCK_MODE && env_1.env.ML_API_URL) {
                try {
                    const mlStart = Date.now();
                    const response = await fetch(`${env_1.env.ML_API_URL}/health`, {
                        method: 'GET',
                        headers: {
                            'Authorization': `Bearer ${env_1.env.ML_API_KEY}`,
                        },
                        signal: AbortSignal.timeout(5000), // 5 second timeout
                    });
                    if (response.ok) {
                        mlApiResponseTime = Date.now() - mlStart;
                        mlApiStatus = 'available';
                    }
                    else {
                        mlApiStatus = 'unavailable';
                    }
                }
                catch (error) {
                    logger_1.logger.error('ML API health check failed:', error);
                    mlApiStatus = 'unavailable';
                }
            }
            // Get queue statistics
            let activeJobs = 0;
            try {
                const queueStats = await queueService_1.queueService.getQueueStats();
                activeJobs = queueStats.active + queueStats.waiting;
            }
            catch (error) {
                logger_1.logger.error('Queue stats failed:', error);
            }
            // Determine overall system status
            let overallStatus = 'healthy';
            if (dbStatus === 'disconnected') {
                overallStatus = 'unhealthy';
            }
            else if (redisStatus === 'disconnected' || (mlApiStatus === 'unavailable' && !env_1.env.ML_MOCK_MODE)) {
                overallStatus = 'degraded';
            }
            const healthResponse = {
                status: overallStatus,
                timestamp: new Date().toISOString(),
                uptime: process.uptime(),
                environment: env_1.env.NODE_ENV,
                version: process.env.npm_package_version || '1.0.0',
                services: {
                    database: {
                        status: dbStatus,
                        responseTime: dbResponseTime,
                    },
                    redis: {
                        status: redisStatus,
                        responseTime: redisResponseTime,
                        memory: redisMemory,
                    },
                    mlApi: {
                        status: mlApiStatus,
                        mockMode: env_1.env.ML_MOCK_MODE,
                        responseTime: mlApiResponseTime,
                    },
                    storage: {
                        status: 'available', // Assume S3 is available if configured
                        provider: 'AWS S3',
                    },
                },
                metrics: {
                    ...dbMetrics,
                    activeJobs,
                },
            };
            const statusCode = overallStatus === 'unhealthy' ? 503 : 200;
            res.status(statusCode).json({
                success: true,
                data: healthResponse,
            });
        }
        catch (error) {
            logger_1.logger.error('System health check failed:', error);
            res.status(500).json({
                success: false,
                error: {
                    code: 'HEALTH_CHECK_FAILED',
                    message: 'Failed to retrieve system health status',
                    timestamp: new Date().toISOString(),
                },
            });
        }
    },
    /**
     * Get job queue monitoring information
     * GET /api/admin/jobs
     */
    async getJobQueueStatus(req, res) {
        try {
            const { limit = 50, status } = req.query;
            // Get queue statistics
            const queueStats = await queueService_1.queueService.getQueueStats();
            // Get recent jobs
            const recentJobs = await queueService_1.queueService.getRecentJobs(parseInt(limit), status);
            const response = {
                queues: {
                    'file-processing': {
                        waiting: queueStats.waiting,
                        active: queueStats.active,
                        completed: queueStats.completed,
                        failed: queueStats.failed,
                        delayed: queueStats.delayed || 0,
                        paused: queueStats.paused || false,
                    },
                },
                jobs: {
                    recent: recentJobs,
                },
            };
            res.json({
                success: true,
                data: response,
            });
        }
        catch (error) {
            logger_1.logger.error('Job queue status failed:', error);
            res.status(500).json({
                success: false,
                error: {
                    code: 'QUEUE_STATUS_FAILED',
                    message: 'Failed to retrieve job queue status',
                    timestamp: new Date().toISOString(),
                },
            });
        }
    },
    /**
     * Load mock data for development
     * POST /api/admin/mock/load
     */
    async loadMockData(req, res) {
        try {
            const { dataType = 'all', userId } = req.body;
            if (!userId) {
                res.status(400).json({
                    success: false,
                    error: {
                        code: 'MISSING_USER_ID',
                        message: 'User ID is required for mock data loading',
                        timestamp: new Date().toISOString(),
                    },
                });
                return;
            }
            const results = {};
            // Load mock topics
            if (dataType === 'all' || dataType === 'topics') {
                const mockTopics = await createMockTopics(userId);
                results.topics = mockTopics.length;
            }
            // Load mock files
            if (dataType === 'all' || dataType === 'files') {
                const mockFiles = await createMockFiles(userId);
                results.files = mockFiles.length;
            }
            // Load mock quizzes
            if (dataType === 'all' || dataType === 'quizzes') {
                const mockQuizzes = await createMockQuizzes(userId);
                results.quizzes = mockQuizzes.length;
            }
            // Load mock analytics events
            if (dataType === 'all' || dataType === 'analytics') {
                const mockEvents = await createMockAnalyticsEvents(userId);
                results.analyticsEvents = mockEvents.length;
            }
            logger_1.logger.info(`Mock data loaded for user ${userId}:`, results);
            res.status(201).json({
                success: true,
                message: 'Mock data loaded successfully',
                data: results,
            });
        }
        catch (error) {
            logger_1.logger.error('Mock data loading failed:', error);
            res.status(500).json({
                success: false,
                error: {
                    code: 'MOCK_DATA_FAILED',
                    message: 'Failed to load mock data',
                    timestamp: new Date().toISOString(),
                },
            });
        }
    },
    /**
     * Get system metrics and performance data
     * GET /api/admin/metrics
     */
    async getSystemMetrics(req, res) {
        try {
            const { timeRange = '24h' } = req.query;
            // Calculate time range
            const now = new Date();
            let startDate;
            switch (timeRange) {
                case '1h':
                    startDate = new Date(now.getTime() - 60 * 60 * 1000);
                    break;
                case '24h':
                    startDate = new Date(now.getTime() - 24 * 60 * 60 * 1000);
                    break;
                case '7d':
                    startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
                    break;
                case '30d':
                    startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
                    break;
                default:
                    startDate = new Date(now.getTime() - 24 * 60 * 60 * 1000);
            }
            // Get performance metrics
            const metrics = {
                system: {
                    uptime: process.uptime(),
                    memory: process.memoryUsage(),
                    cpu: process.cpuUsage(),
                    nodeVersion: process.version,
                },
                database: {
                    totalUsers: await prisma_1.prisma.user.count(),
                    totalFiles: await prisma_1.prisma.file.count(),
                    totalTopics: await prisma_1.prisma.topic.count(),
                    totalQuizzes: await prisma_1.prisma.quiz.count(),
                    recentUploads: await prisma_1.prisma.file.count({
                        where: {
                            createdAt: {
                                gte: startDate,
                            },
                        },
                    }),
                    recentUsers: await prisma_1.prisma.user.count({
                        where: {
                            createdAt: {
                                gte: startDate,
                            },
                        },
                    }),
                },
                queue: await queueService_1.queueService.getQueueStats(),
            };
            res.json({
                success: true,
                data: {
                    timeRange,
                    startDate: startDate.toISOString(),
                    endDate: now.toISOString(),
                    metrics,
                },
            });
        }
        catch (error) {
            logger_1.logger.error('System metrics failed:', error);
            res.status(500).json({
                success: false,
                error: {
                    code: 'METRICS_FAILED',
                    message: 'Failed to retrieve system metrics',
                    timestamp: new Date().toISOString(),
                },
            });
        }
    },
};
// Helper functions for mock data creation
async function createMockTopics(userId) {
    const mockTopics = [
        {
            title: 'Introduction to Data Visualization',
            description: 'Basic concepts and principles of data visualization',
            subtopics: ['Charts', 'Graphs', 'Design Principles'],
            confidence: 0.85,
            estimatedMinutes: 120,
            masteryLevel: 0.0,
            prerequisites: [],
            resources: [],
        },
        {
            title: 'Statistical Analysis',
            description: 'Fundamental statistical methods for data analysis',
            subtopics: ['Descriptive Statistics', 'Inferential Statistics', 'Hypothesis Testing'],
            confidence: 0.92,
            estimatedMinutes: 180,
            masteryLevel: 0.0,
            prerequisites: [],
            resources: [],
        },
        {
            title: 'Data Cleaning and Preprocessing',
            description: 'Techniques for preparing data for analysis',
            subtopics: ['Missing Data', 'Outliers', 'Data Transformation'],
            confidence: 0.78,
            estimatedMinutes: 150,
            masteryLevel: 0.0,
            prerequisites: [],
            resources: [],
        },
    ];
    const createdTopics = [];
    for (const topic of mockTopics) {
        const created = await prisma_1.prisma.topic.create({
            data: {
                ...topic,
                userId,
            },
        });
        createdTopics.push(created);
    }
    return createdTopics;
}
async function createMockFiles(userId) {
    const mockFiles = [
        {
            filename: 'data-visualization-syllabus.pdf',
            originalName: 'Data Visualization Course Syllabus.pdf',
            mimeType: 'application/pdf',
            size: 1024000,
            s3Key: 'mock/data-visualization-syllabus.pdf',
            status: 'completed',
            extractedText: 'This is a mock syllabus for data visualization course...',
            metadata: {
                pageCount: 12,
                ocrUsed: false,
                language: 'en',
                checksum: 'mock-checksum-123',
            },
        },
        {
            filename: 'statistics-notes.txt',
            originalName: 'Statistics Study Notes.txt',
            mimeType: 'text/plain',
            size: 512000,
            s3Key: 'mock/statistics-notes.txt',
            status: 'completed',
            extractedText: 'Statistics study notes covering descriptive and inferential statistics...',
            metadata: {
                ocrUsed: false,
                language: 'en',
                checksum: 'mock-checksum-456',
            },
        },
    ];
    const createdFiles = [];
    for (const file of mockFiles) {
        const created = await prisma_1.prisma.file.create({
            data: {
                ...file,
                userId,
            },
        });
        createdFiles.push(created);
    }
    return createdFiles;
}
async function createMockQuizzes(userId) {
    const mockQuizzes = [
        {
            title: 'Data Visualization Basics Quiz',
            topicIds: [],
            questions: [
                {
                    text: 'What is the primary purpose of data visualization?',
                    options: [
                        'To make data look pretty',
                        'To communicate insights effectively',
                        'To hide data complexity',
                        'To impress stakeholders',
                    ],
                    correctIndex: 1,
                    explanation: 'Data visualization primarily aims to communicate insights and patterns in data effectively.',
                    difficulty: 'easy',
                    topicId: '',
                },
            ],
            settings: {
                timeLimit: 300,
                shuffleQuestions: true,
                showExplanations: true,
            },
        },
    ];
    const createdQuizzes = [];
    for (const quiz of mockQuizzes) {
        const created = await prisma_1.prisma.quiz.create({
            data: {
                ...quiz,
                userId,
            },
        });
        createdQuizzes.push(created);
    }
    return createdQuizzes;
}
async function createMockAnalyticsEvents(userId) {
    const eventTypes = ['study_session', 'quiz_completed', 'file_uploaded', 'topic_viewed'];
    const events = [];
    // Create events for the last 7 days
    for (let i = 0; i < 7; i++) {
        const date = new Date();
        date.setDate(date.getDate() - i);
        for (let j = 0; j < Math.floor(Math.random() * 5) + 1; j++) {
            const eventType = eventTypes[Math.floor(Math.random() * eventTypes.length)];
            events.push({
                userId,
                eventType,
                eventData: {
                    duration: Math.floor(Math.random() * 3600) + 300, // 5 minutes to 1 hour
                    score: eventType === 'quiz_completed' ? Math.floor(Math.random() * 100) : undefined,
                },
                createdAt: date,
            });
        }
    }
    const createdEvents = [];
    for (const event of events) {
        const created = await prisma_1.prisma.analyticsEvent.create({
            data: event,
        });
        createdEvents.push(created);
    }
    return createdEvents;
}
//# sourceMappingURL=adminController.js.map