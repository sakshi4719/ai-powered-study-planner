"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.uploadMiddleware = exports.fileController = void 0;
const fileService_1 = require("../services/fileService");
const s3Service_1 = require("../services/s3Service");
const queueService_1 = require("../services/queueService");
const file_1 = require("../schemas/file");
const logger_1 = require("../utils/logger");
const multer_1 = __importDefault(require("multer"));
// Configure multer for file uploads
const upload = (0, multer_1.default)({
    storage: multer_1.default.memoryStorage(),
    limits: {
        fileSize: 26214400, // 25MB
    },
});
exports.fileController = {
    // Generate signed URL for S3 upload
    async generateSignedUrl(req, res) {
        try {
            const { filename, contentType, size } = file_1.signedUrlRequestSchema.parse(req.body);
            const userId = req.user.id;
            // Generate S3 key
            const s3Key = s3Service_1.s3Service.generateFileKey(userId, filename);
            // Generate signed URL
            const signedUrl = await s3Service_1.s3Service.generateSignedUploadUrl(s3Key, contentType);
            // Create file record in database
            const file = await fileService_1.fileService.createFile({
                userId,
                filename: s3Key.split('/').pop(),
                originalName: filename,
                mimeType: contentType,
                size,
                s3Key,
            });
            res.json({
                success: true,
                data: {
                    fileId: file.id,
                    signedUrl,
                    s3Key,
                    expiresIn: 3600, // 1 hour
                },
            });
        }
        catch (error) {
            logger_1.logger.error('Error generating signed URL:', error);
            res.status(400).json({
                success: false,
                error: {
                    code: 'SIGNED_URL_ERROR',
                    message: error instanceof Error ? error.message : 'Failed to generate signed URL',
                },
            });
        }
    },
    // Direct file upload endpoint
    async uploadFile(req, res) {
        try {
            if (!req.file) {
                return res.status(400).json({
                    success: false,
                    error: {
                        code: 'NO_FILE',
                        message: 'No file provided',
                    },
                });
            }
            const userId = req.user.id;
            const { originalname, mimetype, size, buffer } = req.file;
            // Validate file
            const validation = await fileService_1.fileService.validateFile(buffer, mimetype, size);
            if (!validation.isValid) {
                return res.status(400).json({
                    success: false,
                    error: {
                        code: 'INVALID_FILE',
                        message: validation.error,
                    },
                });
            }
            // Generate S3 key
            const s3Key = s3Service_1.s3Service.generateFileKey(userId, originalname);
            // Create file record
            const file = await fileService_1.fileService.createFile({
                userId,
                filename: s3Key.split('/').pop(),
                originalName: originalname,
                mimeType: validation.detectedMimeType || mimetype,
                size,
                s3Key,
            });
            // In mock mode, simulate upload success
            if (process.env.S3_MOCK_MODE === 'true') {
                // Add to processing queue
                await queueService_1.queueService.addFileProcessingJob({
                    fileId: file.id,
                    userId,
                    s3Key,
                    originalName: originalname,
                    mimeType: validation.detectedMimeType || mimetype,
                });
                return res.json({
                    success: true,
                    data: {
                        fileId: file.id,
                        filename: file.filename,
                        originalName: file.originalName,
                        size: file.size.toString(),
                        status: file.status,
                        uploadedAt: file.createdAt,
                    },
                });
            }
            // TODO: In production, upload buffer to S3 here
            // For now, just add to processing queue
            await queueService_1.queueService.addFileProcessingJob({
                fileId: file.id,
                userId,
                s3Key,
                originalName: originalname,
                mimeType: validation.detectedMimeType || mimetype,
            });
            res.json({
                success: true,
                data: {
                    fileId: file.id,
                    filename: file.filename,
                    originalName: file.originalName,
                    size: file.size.toString(),
                    status: file.status,
                    uploadedAt: file.createdAt,
                },
            });
        }
        catch (error) {
            logger_1.logger.error('Error uploading file:', error);
            res.status(500).json({
                success: false,
                error: {
                    code: 'UPLOAD_ERROR',
                    message: error instanceof Error ? error.message : 'Failed to upload file',
                },
            });
        }
    },
    // Get file metadata
    async getFile(req, res) {
        try {
            const { fileId } = file_1.fileParamsSchema.parse(req.params);
            const userId = req.user.id;
            const file = await fileService_1.fileService.getFileById(fileId, userId);
            if (!file) {
                return res.status(404).json({
                    success: false,
                    error: {
                        code: 'FILE_NOT_FOUND',
                        message: 'File not found',
                    },
                });
            }
            // Generate download URL if file is completed
            let downloadUrl;
            if (file.status === 'completed') {
                downloadUrl = await s3Service_1.s3Service.generateSignedDownloadUrl(file.s3Key);
            }
            res.json({
                success: true,
                data: {
                    id: file.id,
                    filename: file.filename,
                    originalName: file.originalName,
                    mimeType: file.mimeType,
                    size: file.size.toString(),
                    status: file.status,
                    extractedText: file.extractedText,
                    metadata: file.metadata,
                    downloadUrl,
                    createdAt: file.createdAt,
                    processedAt: file.processedAt,
                },
            });
        }
        catch (error) {
            logger_1.logger.error('Error fetching file:', error);
            res.status(500).json({
                success: false,
                error: {
                    code: 'FETCH_ERROR',
                    message: error instanceof Error ? error.message : 'Failed to fetch file',
                },
            });
        }
    },
    // Get user files
    async getUserFiles(req, res) {
        try {
            const { page, limit, status } = file_1.fileQuerySchema.parse(req.query);
            const userId = req.user.id;
            const result = await fileService_1.fileService.getUserFiles(userId, page, limit);
            // Filter by status if provided
            let files = result.files;
            if (status) {
                files = files.filter(file => file.status === status);
            }
            res.json({
                success: true,
                data: {
                    files: files.map(file => ({
                        id: file.id,
                        filename: file.filename,
                        originalName: file.originalName,
                        mimeType: file.mimeType,
                        size: file.size.toString(),
                        status: file.status,
                        metadata: file.metadata,
                        createdAt: file.createdAt,
                        processedAt: file.processedAt,
                    })),
                    pagination: {
                        page: result.page,
                        limit: result.limit,
                        total: result.total,
                        totalPages: result.totalPages,
                    },
                },
            });
        }
        catch (error) {
            logger_1.logger.error('Error fetching user files:', error);
            res.status(500).json({
                success: false,
                error: {
                    code: 'FETCH_ERROR',
                    message: error instanceof Error ? error.message : 'Failed to fetch files',
                },
            });
        }
    },
    // Delete file
    async deleteFile(req, res) {
        try {
            const { fileId } = file_1.fileParamsSchema.parse(req.params);
            const userId = req.user.id;
            await fileService_1.fileService.deleteFile(fileId, userId);
            res.json({
                success: true,
                message: 'File deleted successfully',
            });
        }
        catch (error) {
            logger_1.logger.error('Error deleting file:', error);
            res.status(500).json({
                success: false,
                error: {
                    code: 'DELETE_ERROR',
                    message: error instanceof Error ? error.message : 'Failed to delete file',
                },
            });
        }
    },
    // Get job status
    async getJobStatus(req, res) {
        try {
            const { jobId } = req.params;
            const jobStatus = await queueService_1.queueService.getJobStatus(jobId);
            if (!jobStatus) {
                return res.status(404).json({
                    success: false,
                    error: {
                        code: 'JOB_NOT_FOUND',
                        message: 'Job not found',
                    },
                });
            }
            res.json({
                success: true,
                data: jobStatus,
            });
        }
        catch (error) {
            logger_1.logger.error('Error fetching job status:', error);
            res.status(500).json({
                success: false,
                error: {
                    code: 'JOB_STATUS_ERROR',
                    message: error instanceof Error ? error.message : 'Failed to fetch job status',
                },
            });
        }
    },
    // Get queue statistics (admin endpoint)
    async getQueueStats(req, res) {
        try {
            const stats = await queueService_1.queueService.getQueueStats();
            res.json({
                success: true,
                data: stats,
            });
        }
        catch (error) {
            logger_1.logger.error('Error fetching queue stats:', error);
            res.status(500).json({
                success: false,
                error: {
                    code: 'QUEUE_STATS_ERROR',
                    message: error instanceof Error ? error.message : 'Failed to fetch queue statistics',
                },
            });
        }
    },
};
// Export multer middleware
exports.uploadMiddleware = upload.single('file');
//# sourceMappingURL=fileController.js.map