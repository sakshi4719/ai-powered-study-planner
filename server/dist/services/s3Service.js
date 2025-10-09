"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.s3Service = void 0;
const client_s3_1 = require("@aws-sdk/client-s3");
const s3_request_presigner_1 = require("@aws-sdk/s3-request-presigner");
const env_1 = require("../config/env");
const logger_1 = require("../utils/logger");
class S3Service {
    s3Client;
    bucketName;
    mockMode;
    constructor() {
        this.mockMode = env_1.env.S3_MOCK_MODE;
        this.bucketName = env_1.env.S3_BUCKET_NAME || 'syllabyte-files';
        if (!this.mockMode) {
            this.s3Client = new client_s3_1.S3Client({
                region: env_1.env.AWS_REGION,
                credentials: {
                    accessKeyId: env_1.env.AWS_ACCESS_KEY_ID,
                    secretAccessKey: env_1.env.AWS_SECRET_ACCESS_KEY,
                },
            });
        }
        else {
            // Mock S3 client for development
            this.s3Client = {};
            logger_1.logger.info('S3Service initialized in mock mode');
        }
    }
    async generateSignedUploadUrl(key, contentType, expiresIn = 3600) {
        if (this.mockMode) {
            // Return a mock signed URL for development
            return `https://mock-s3-bucket.s3.amazonaws.com/${key}?mock=true&expires=${Date.now() + expiresIn * 1000}`;
        }
        try {
            const command = new client_s3_1.PutObjectCommand({
                Bucket: this.bucketName,
                Key: key,
                ContentType: contentType,
            });
            const signedUrl = await (0, s3_request_presigner_1.getSignedUrl)(this.s3Client, command, { expiresIn });
            logger_1.logger.info(`Generated signed upload URL for key: ${key}`);
            return signedUrl;
        }
        catch (error) {
            logger_1.logger.error('Error generating signed upload URL:', error);
            throw new Error('Failed to generate signed upload URL');
        }
    }
    async generateSignedDownloadUrl(key, expiresIn = 3600) {
        if (this.mockMode) {
            // Return a mock signed URL for development
            return `https://mock-s3-bucket.s3.amazonaws.com/${key}?mock=true&expires=${Date.now() + expiresIn * 1000}`;
        }
        try {
            const command = new client_s3_1.GetObjectCommand({
                Bucket: this.bucketName,
                Key: key,
            });
            const signedUrl = await (0, s3_request_presigner_1.getSignedUrl)(this.s3Client, command, { expiresIn });
            logger_1.logger.info(`Generated signed download URL for key: ${key}`);
            return signedUrl;
        }
        catch (error) {
            logger_1.logger.error('Error generating signed download URL:', error);
            throw new Error('Failed to generate signed download URL');
        }
    }
    async deleteFile(key) {
        if (this.mockMode) {
            logger_1.logger.info(`Mock delete file: ${key}`);
            return;
        }
        try {
            const command = new client_s3_1.DeleteObjectCommand({
                Bucket: this.bucketName,
                Key: key,
            });
            await this.s3Client.send(command);
            logger_1.logger.info(`Deleted file from S3: ${key}`);
        }
        catch (error) {
            logger_1.logger.error('Error deleting file from S3:', error);
            throw new Error('Failed to delete file from S3');
        }
    }
    generateFileKey(userId, originalFilename) {
        const timestamp = Date.now();
        const randomString = Math.random().toString(36).substring(2, 15);
        const extension = originalFilename.split('.').pop();
        return `uploads/${userId}/${timestamp}-${randomString}.${extension}`;
    }
}
exports.s3Service = new S3Service();
//# sourceMappingURL=s3Service.js.map