"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.queueService = exports.fileProcessingQueue = void 0;
const bullmq_1 = require("bullmq");
const ioredis_1 = __importDefault(require("ioredis"));
const env_1 = require("../config/env");
const logger_1 = require("../utils/logger");
const fileService_1 = require("./fileService");
// Redis connection with error handling
let redis = null;
let redisAvailable = false;
try {
    redis = new ioredis_1.default(env_1.env.REDIS_URL || 'redis://localhost:6379', {
        maxRetriesPerRequest: null,
        lazyConnect: true,
        enableReadyCheck: false,
    });
    redis.on('connect', () => {
        redisAvailable = true;
        logger_1.logger.info('✅ Redis connected successfully');
    });
    redis.on('error', (err) => {
        redisAvailable = false;
        logger_1.logger.warn('⚠️ Redis connection failed, running in mock mode:', err.message);
    });
}
catch (error) {
    logger_1.logger.warn('⚠️ Redis not available, running in mock mode');
    redisAvailable = false;
}
// File processing queue (only if Redis is available)
exports.fileProcessingQueue = null;
if (redis && redisAvailable) {
    try {
        exports.fileProcessingQueue = new bullmq_1.Queue('file-processing', {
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
    }
    catch (error) {
        logger_1.logger.warn('⚠️ Could not create queue, running in mock mode');
        exports.fileProcessingQueue = null;
    }
}
// File processing worker (only if Redis is available)
let fileProcessingWorker = null;
if (redis && exports.fileProcessingQueue) {
    try {
        fileProcessingWorker = new bullmq_1.Worker('file-processing', async (job) => {
            const { fileId, userId, s3Key, originalName, mimeType } = job.data;
            logger_1.logger.info(`Processing file: ${fileId} for user: ${userId}`);
            try {
                // Update file status to processing
                await fileService_1.fileService.updateFileStatus(fileId, 'processing');
                // Extract text content from file
                const extractedText = await fileService_1.fileService.extractTextFromFile(s3Key, mimeType);
                // Extract metadata
                const metadata = await fileService_1.fileService.extractFileMetadata(s3Key, mimeType, extractedText);
                // Update file with extracted content and metadata
                await fileService_1.fileService.updateFileContent(fileId, extractedText, metadata);
                // Update file status to completed
                await fileService_1.fileService.updateFileStatus(fileId, 'completed');
                logger_1.logger.info(`Successfully processed file: ${fileId}`);
                return { success: true, fileId, extractedText: extractedText.substring(0, 100) + '...' };
            }
            catch (error) {
                logger_1.logger.error(`Error processing file ${fileId}:`, error);
                // Update file status to failed
                await fileService_1.fileService.updateFileStatus(fileId, 'failed');
                throw error;
            }
        }, {
            connection: redis,
            concurrency: 5,
        });
    }
    catch (error) {
        logger_1.logger.warn('⚠️ Could not create worker, running in mock mode');
        fileProcessingWorker = null;
    }
}
// Worker event handlers (only if worker exists)
if (fileProcessingWorker) {
    fileProcessingWorker.on('completed', (job) => {
        logger_1.logger.info(`File processing job ${job.id} completed successfully`);
    });
    fileProcessingWorker.on('failed', (job, err) => {
        logger_1.logger.error(`File processing job ${job?.id} failed:`, err);
    });
    fileProcessingWorker.on('error', (err) => {
        logger_1.logger.error('File processing worker error:', err);
    });
}
// Queue management functions
exports.queueService = {
    async addFileProcessingJob(data) {
        if (!exports.fileProcessingQueue) {
            logger_1.logger.warn('Queue not available, processing file synchronously');
            // Process file synchronously in mock mode
            try {
                await fileService_1.fileService.updateFileStatus(data.fileId, 'processing');
                const extractedText = await fileService_1.fileService.extractTextFromFile(data.s3Key, data.mimeType);
                const metadata = await fileService_1.fileService.extractFileMetadata(data.s3Key, data.mimeType, extractedText);
                await fileService_1.fileService.updateFileContent(data.fileId, extractedText, metadata);
                await fileService_1.fileService.updateFileStatus(data.fileId, 'completed');
                logger_1.logger.info(`Successfully processed file synchronously: ${data.fileId}`);
            }
            catch (error) {
                logger_1.logger.error(`Error processing file synchronously ${data.fileId}:`, error);
                await fileService_1.fileService.updateFileStatus(data.fileId, 'failed');
            }
            return null;
        }
        const job = await exports.fileProcessingQueue.add('process-file', data, {
            priority: 1,
            delay: 0,
        });
        logger_1.logger.info(`Added file processing job: ${job.id} for file: ${data.fileId}`);
        return job;
    },
    async getJobStatus(jobId) {
        if (!exports.fileProcessingQueue) {
            return { status: 'mock_mode', message: 'Queue not available' };
        }
        const job = await exports.fileProcessingQueue.getJob(jobId);
        if (!job) {
            return null;
        }
        return {
            id: job.id,
            name: job.name,
            data: job.data,
            progress: job.progress,
            returnvalue: job.returnvalue,
            failedReason: job.failedReason,
            processedOn: job.processedOn,
            finishedOn: job.finishedOn,
            opts: job.opts,
        };
    },
    async getQueueStats() {
        if (!exports.fileProcessingQueue) {
            return {
                waiting: 0,
                active: 0,
                completed: 0,
                failed: 0,
                delayed: 0,
                paused: false,
                mockMode: true,
            };
        }
        const waiting = await exports.fileProcessingQueue.getWaiting();
        const active = await exports.fileProcessingQueue.getActive();
        const completed = await exports.fileProcessingQueue.getCompleted();
        const failed = await exports.fileProcessingQueue.getFailed();
        const delayed = await exports.fileProcessingQueue.getDelayed();
        return {
            waiting: waiting.length,
            active: active.length,
            completed: completed.length,
            failed: failed.length,
            delayed: delayed.length,
            paused: await exports.fileProcessingQueue.isPaused(),
        };
    },
    async getRecentJobs(limit = 50, status) {
        if (!exports.fileProcessingQueue) {
            return [];
        }
        let jobs = [];
        try {
            if (!status || status === 'all') {
                const [waiting, active, completed, failed] = await Promise.all([
                    exports.fileProcessingQueue.getWaiting(0, Math.min(limit, 20)),
                    exports.fileProcessingQueue.getActive(0, Math.min(limit, 20)),
                    exports.fileProcessingQueue.getCompleted(0, Math.min(limit, 20)),
                    exports.fileProcessingQueue.getFailed(0, Math.min(limit, 20)),
                ]);
                jobs = [...waiting, ...active, ...completed, ...failed];
            }
            else {
                switch (status) {
                    case 'waiting':
                        jobs = await exports.fileProcessingQueue.getWaiting(0, limit);
                        break;
                    case 'active':
                        jobs = await exports.fileProcessingQueue.getActive(0, limit);
                        break;
                    case 'completed':
                        jobs = await exports.fileProcessingQueue.getCompleted(0, limit);
                        break;
                    case 'failed':
                        jobs = await exports.fileProcessingQueue.getFailed(0, limit);
                        break;
                }
            }
            return jobs.map(job => ({
                id: job.id,
                name: job.name,
                status: job.finishedOn ? (job.failedReason ? 'failed' : 'completed') :
                    job.processedOn ? 'active' : 'waiting',
                progress: job.progress || 0,
                createdAt: new Date(job.timestamp).toISOString(),
                processedAt: job.processedOn ? new Date(job.processedOn).toISOString() : undefined,
                finishedAt: job.finishedOn ? new Date(job.finishedOn).toISOString() : undefined,
                failedReason: job.failedReason,
                data: job.data,
            })).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
        }
        catch (error) {
            logger_1.logger.error('Error getting recent jobs:', error);
            return [];
        }
    },
    async cleanQueue() {
        if (!exports.fileProcessingQueue) {
            logger_1.logger.info('Queue not available, skipping cleanup');
            return;
        }
        await exports.fileProcessingQueue.clean(24 * 60 * 60 * 1000, 100); // Clean jobs older than 24 hours
        logger_1.logger.info('Cleaned old jobs from file processing queue');
    },
};
// Graceful shutdown
process.on('SIGTERM', async () => {
    logger_1.logger.info('Shutting down file processing worker...');
    if (fileProcessingWorker) {
        await fileProcessingWorker.close();
    }
    if (redis) {
        await redis.quit();
    }
});
//# sourceMappingURL=queueService.js.map