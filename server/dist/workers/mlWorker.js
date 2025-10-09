"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.mlWorker = void 0;
const bullmq_1 = require("bullmq");
const ioredis_1 = __importDefault(require("ioredis"));
const env_1 = require("../config/env");
const logger_1 = require("../utils/logger");
const fileService_1 = require("../services/fileService");
// Redis connection
const redis = new ioredis_1.default(env_1.env.REDIS_URL, {
    maxRetriesPerRequest: 3,
    lazyConnect: true,
});
// ML processing worker
const mlWorker = new bullmq_1.Worker('ml-processing', async (job) => {
    const { fileId, userId, content, filename, options } = job.data;
    logger_1.logger.info(`Processing ML job: ${job.id} for file: ${fileId}`);
    try {
        // Update job progress
        await job.updateProgress(10);
        // Simulate ML processing steps
        await job.updateProgress(30);
        // For mock mode, we'll simulate processing time
        if (env_1.env.ML_MOCK_MODE) {
            // Simulate processing delay
            await new Promise(resolve => setTimeout(resolve, 2000));
            await job.updateProgress(60);
            // Generate mock response
            const mockResponse = await generateMockAnalysis(content, filename);
            await job.updateProgress(90);
            // Store results in database
            await storeAnalysisResults(fileId, userId, mockResponse);
            await job.updateProgress(100);
            logger_1.logger.info(`Successfully processed ML job: ${job.id}`);
            return mockResponse;
        }
        // For real ML API integration
        // This would make actual API calls to external ML service
        await job.updateProgress(50);
        // Placeholder for real ML processing
        const analysisResponse = await processWithRealML(content, filename, options);
        await job.updateProgress(80);
        // Store results
        await storeAnalysisResults(fileId, userId, analysisResponse);
        await job.updateProgress(100);
        logger_1.logger.info(`Successfully processed ML job: ${job.id}`);
        return analysisResponse;
    }
    catch (error) {
        logger_1.logger.error(`Error processing ML job ${job.id}:`, error);
        throw error;
    }
}, {
    connection: redis,
    concurrency: 3, // Process up to 3 ML jobs concurrently
});
exports.mlWorker = mlWorker;
// Worker event handlers
mlWorker.on('completed', (job) => {
    logger_1.logger.info(`ML job ${job.id} completed successfully`);
});
mlWorker.on('failed', (job, err) => {
    logger_1.logger.error(`ML job ${job?.id} failed:`, err);
});
mlWorker.on('error', (err) => {
    logger_1.logger.error('ML worker error:', err);
});
// Helper functions
async function generateMockAnalysis(content, filename) {
    const wordCount = content.split(' ').length;
    const topicCount = Math.min(Math.max(Math.floor(wordCount / 200), 2), 8);
    const topics = [];
    const sampleTopics = [
        'Introduction to Computer Science',
        'Data Structures and Algorithms',
        'Object-Oriented Programming',
        'Database Systems',
        'Software Engineering',
        'Computer Networks',
        'Operating Systems',
        'Machine Learning',
    ];
    for (let i = 0; i < topicCount; i++) {
        topics.push({
            id: `topic-${Date.now()}-${i}`,
            title: sampleTopics[i] || `Topic ${i + 1}`,
            description: `Comprehensive study of ${sampleTopics[i]?.toLowerCase() || `topic ${i + 1}`} concepts and practical applications.`,
            subtopics: [
                `${sampleTopics[i]} Fundamentals`,
                `${sampleTopics[i]} Advanced Concepts`,
                `${sampleTopics[i]} Applications`,
            ],
            confidence: 0.7 + Math.random() * 0.25,
            estimatedMinutes: 45 + Math.floor(Math.random() * 60),
            prerequisites: i > 0 ? [`topic-${Date.now()}-${i - 1}`] : [],
            resources: [
                {
                    id: `resource-${i}-1`,
                    title: `${sampleTopics[i]} Lecture Notes`,
                    type: 'pdf',
                    description: `Comprehensive lecture notes on ${sampleTopics[i]?.toLowerCase()}`,
                    tags: ['lecture', 'theory'],
                },
                {
                    id: `resource-${i}-2`,
                    title: `${sampleTopics[i]} Lab Exercises`,
                    type: 'exercise',
                    description: `Hands-on exercises for ${sampleTopics[i]?.toLowerCase()}`,
                    tags: ['practice', 'hands-on'],
                },
            ],
        });
    }
    return {
        topics,
        keyConcepts: [
            'Problem Solving',
            'Critical Thinking',
            'Algorithm Design',
            'System Architecture',
            'Best Practices',
        ],
        estimatedStudyTime: topicCount * 50,
        confidence: 0.85,
        summary: `Successfully analyzed ${filename} and extracted ${topicCount} key learning topics with detailed study materials and time estimates.`,
    };
}
async function processWithRealML(content, filename, options) {
    // This would integrate with actual ML service
    // For now, return mock data
    return generateMockAnalysis(content, filename);
}
async function storeAnalysisResults(fileId, userId, results) {
    try {
        // Store topics in database
        for (const topic of results.topics) {
            await fileService_1.fileService.createTopic({
                userId,
                title: topic.title,
                description: topic.description,
                subtopics: topic.subtopics,
                confidence: topic.confidence,
                estimatedMinutes: topic.estimatedMinutes,
                prerequisites: topic.prerequisites,
                resources: topic.resources,
            });
        }
        // Update file with analysis metadata
        await fileService_1.fileService.updateFileMetadata(fileId, {
            analyzed: true,
            analysisDate: new Date(),
            topicCount: results.topics.length,
            confidence: results.confidence,
            estimatedStudyTime: results.estimatedStudyTime,
            keyConcepts: results.keyConcepts,
        });
        logger_1.logger.info(`Stored analysis results for file: ${fileId}`);
    }
    catch (error) {
        logger_1.logger.error('Error storing analysis results:', error);
        throw error;
    }
}
// Graceful shutdown
process.on('SIGTERM', async () => {
    logger_1.logger.info('Shutting down ML worker...');
    await mlWorker.close();
    await redis.quit();
});
//# sourceMappingURL=mlWorker.js.map