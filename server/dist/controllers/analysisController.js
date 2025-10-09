"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.analysisController = exports.AnalysisController = void 0;
const zod_1 = require("zod");
const mlService_1 = require("../services/mlService");
const fileService_1 = require("../services/fileService");
const logger_1 = require("../utils/logger");
// Validation schemas
const analyzeRequestSchema = zod_1.z.object({
    fileId: zod_1.z.string().cuid(),
    options: zod_1.z.object({
        extractTopics: zod_1.z.boolean().default(true),
        generateQuiz: zod_1.z.boolean().default(false),
        estimateTime: zod_1.z.boolean().default(true),
        async: zod_1.z.boolean().default(false),
    }).optional(),
});
const jobIdSchema = zod_1.z.object({
    jobId: zod_1.z.string(),
});
const callbackSchema = zod_1.z.object({
    jobId: zod_1.z.string(),
    success: zod_1.z.boolean(),
    data: zod_1.z.any().optional(),
    error: zod_1.z.string().optional(),
});
class AnalysisController {
    /**
     * POST /api/analyze
     * Analyze uploaded file content using ML service
     */
    async analyzeFile(req, res) {
        try {
            const { fileId, options } = analyzeRequestSchema.parse(req.body);
            const userId = req.user.id;
            logger_1.logger.info(`Analysis request for file: ${fileId} by user: ${userId}`);
            // Get file information
            const file = await fileService_1.fileService.getFileById(fileId);
            if (!file) {
                res.status(404).json({
                    success: false,
                    error: {
                        code: 'FILE_NOT_FOUND',
                        message: 'File not found',
                    },
                });
                return;
            }
            // Verify file ownership
            if (file.userId !== userId) {
                res.status(403).json({
                    success: false,
                    error: {
                        code: 'UNAUTHORIZED',
                        message: 'Access denied to this file',
                    },
                });
                return;
            }
            // Check if file is processed
            if (file.status !== 'completed') {
                res.status(400).json({
                    success: false,
                    error: {
                        code: 'FILE_NOT_READY',
                        message: 'File is not ready for analysis',
                        details: { status: file.status },
                    },
                });
                return;
            }
            // Prepare analysis request
            const analysisRequest = {
                fileId,
                userId,
                content: file.extractedText || '',
                filename: file.originalName,
                options,
            };
            // Perform analysis
            const result = await mlService_1.mlService.analyzeContent(analysisRequest);
            // Check if it's a job response (async) or direct response (sync)
            if ('jobId' in result) {
                res.status(202).json({
                    success: true,
                    data: result,
                });
            }
            else {
                // Store analysis results in database
                await this.storeAnalysisResults(fileId, userId, result);
                res.status(200).json({
                    success: true,
                    data: result,
                });
            }
        }
        catch (error) {
            logger_1.logger.error('Analysis error:', error);
            if (error instanceof zod_1.z.ZodError) {
                res.status(400).json({
                    success: false,
                    error: {
                        code: 'VALIDATION_ERROR',
                        message: 'Invalid request data',
                        details: error.errors,
                    },
                });
                return;
            }
            res.status(500).json({
                success: false,
                error: {
                    code: 'ANALYSIS_ERROR',
                    message: 'Failed to analyze file',
                    details: error instanceof Error ? error.message : 'Unknown error',
                },
            });
        }
    }
    /**
     * GET /api/jobs/:jobId
     * Get status of analysis job
     */
    async getJobStatus(req, res) {
        try {
            const { jobId } = jobIdSchema.parse(req.params);
            logger_1.logger.info(`Job status request for: ${jobId}`);
            const jobStatus = await mlService_1.mlService.getJobStatus(jobId);
            if (!jobStatus) {
                res.status(404).json({
                    success: false,
                    error: {
                        code: 'JOB_NOT_FOUND',
                        message: 'Job not found',
                    },
                });
                return;
            }
            res.status(200).json({
                success: true,
                data: jobStatus,
            });
        }
        catch (error) {
            logger_1.logger.error('Job status error:', error);
            res.status(500).json({
                success: false,
                error: {
                    code: 'JOB_STATUS_ERROR',
                    message: 'Failed to get job status',
                },
            });
        }
    }
    /**
     * POST /api/ml/callback
     * Handle ML service callbacks for async jobs
     */
    async handleMLCallback(req, res) {
        try {
            const { jobId, success, data, error } = callbackSchema.parse(req.body);
            logger_1.logger.info(`ML callback for job: ${jobId}, success: ${success}`);
            await mlService_1.mlService.handleCallback(jobId, {
                success,
                data,
                error,
            });
            // If successful, store results in database
            if (success && data) {
                // Get job details to find fileId and userId
                const jobStatus = await mlService_1.mlService.getJobStatus(jobId);
                if (jobStatus && jobStatus.result) {
                    // Extract fileId from job data (would need to be stored in job)
                    // For now, we'll handle this in the ML service worker
                }
            }
            res.status(200).json({
                success: true,
                message: 'Callback processed successfully',
            });
        }
        catch (error) {
            logger_1.logger.error('ML callback error:', error);
            res.status(500).json({
                success: false,
                error: {
                    code: 'CALLBACK_ERROR',
                    message: 'Failed to process callback',
                },
            });
        }
    }
    /**
     * GET /api/ml/health
     * Check ML service health status
     */
    async getMLHealth(req, res) {
        try {
            const health = await mlService_1.mlService.healthCheck();
            const statusCode = health.status === 'healthy' ? 200 :
                health.status === 'degraded' ? 200 : 503;
            res.status(statusCode).json({
                success: true,
                data: health,
            });
        }
        catch (error) {
            logger_1.logger.error('ML health check error:', error);
            res.status(503).json({
                success: false,
                error: {
                    code: 'HEALTH_CHECK_ERROR',
                    message: 'Failed to check ML service health',
                },
            });
        }
    }
    async storeAnalysisResults(fileId, userId, results) {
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
            });
            logger_1.logger.info(`Stored analysis results for file: ${fileId}`);
        }
        catch (error) {
            logger_1.logger.error('Error storing analysis results:', error);
            // Don't throw error as analysis was successful
        }
    }
}
exports.AnalysisController = AnalysisController;
exports.analysisController = new AnalysisController();
//# sourceMappingURL=analysisController.js.map