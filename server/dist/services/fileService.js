"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.fileService = void 0;
const client_1 = require("@prisma/client");
const file_type_1 = require("file-type");
const crypto_1 = __importDefault(require("crypto"));
const s3Service_1 = require("./s3Service");
const logger_1 = require("../utils/logger");
const env_1 = require("../config/env");
const prisma = new client_1.PrismaClient();
class FileService {
    allowedMimeTypes;
    maxFileSize;
    constructor() {
        this.allowedMimeTypes = new Set(env_1.env.ALLOWED_FILE_TYPES.split(','));
        this.maxFileSize = env_1.env.MAX_FILE_SIZE;
    }
    async createFile(data) {
        try {
            const file = await prisma.file.create({
                data: {
                    userId: data.userId,
                    filename: data.filename,
                    originalName: data.originalName,
                    mimeType: data.mimeType,
                    size: BigInt(data.size),
                    s3Key: data.s3Key,
                    status: 'uploading',
                    metadata: {},
                },
            });
            logger_1.logger.info(`Created file record: ${file.id} for user: ${data.userId}`);
            return file;
        }
        catch (error) {
            logger_1.logger.error('Error creating file record:', error);
            throw new Error('Failed to create file record');
        }
    }
    async getFileById(fileId, userId) {
        try {
            const where = { id: fileId };
            if (userId) {
                where.userId = userId;
            }
            const file = await prisma.file.findUnique({
                where,
                include: {
                    user: {
                        select: {
                            id: true,
                            name: true,
                            email: true,
                        },
                    },
                },
            });
            return file;
        }
        catch (error) {
            logger_1.logger.error('Error fetching file:', error);
            throw new Error('Failed to fetch file');
        }
    }
    async getUserFiles(userId, page = 1, limit = 20) {
        try {
            const skip = (page - 1) * limit;
            const [files, total] = await Promise.all([
                prisma.file.findMany({
                    where: { userId },
                    orderBy: { createdAt: 'desc' },
                    skip,
                    take: limit,
                }),
                prisma.file.count({
                    where: { userId },
                }),
            ]);
            return {
                files,
                total,
                page,
                limit,
                totalPages: Math.ceil(total / limit),
            };
        }
        catch (error) {
            logger_1.logger.error('Error fetching user files:', error);
            throw new Error('Failed to fetch user files');
        }
    }
    async updateFileStatus(fileId, status) {
        try {
            const file = await prisma.file.update({
                where: { id: fileId },
                data: {
                    status,
                    processedAt: status === 'completed' ? new Date() : undefined,
                },
            });
            logger_1.logger.info(`Updated file ${fileId} status to: ${status}`);
            return file;
        }
        catch (error) {
            logger_1.logger.error('Error updating file status:', error);
            throw new Error('Failed to update file status');
        }
    }
    async updateFileContent(fileId, extractedText, metadata) {
        try {
            const file = await prisma.file.update({
                where: { id: fileId },
                data: {
                    extractedText,
                    metadata: metadata,
                    status: 'completed',
                    processedAt: new Date(),
                },
            });
            logger_1.logger.info(`Updated file ${fileId} with extracted content`);
            return file;
        }
        catch (error) {
            logger_1.logger.error('Error updating file content:', error);
            throw new Error('Failed to update file content');
        }
    }
    async deleteFile(fileId, userId) {
        try {
            const file = await prisma.file.findUnique({
                where: { id: fileId },
            });
            if (!file || file.userId !== userId) {
                throw new Error('File not found or access denied');
            }
            // Delete from S3
            await s3Service_1.s3Service.deleteFile(file.s3Key);
            // Delete from database
            await prisma.file.delete({
                where: { id: fileId },
            });
            logger_1.logger.info(`Deleted file: ${fileId}`);
        }
        catch (error) {
            logger_1.logger.error('Error deleting file:', error);
            throw new Error('Failed to delete file');
        }
    }
    async validateFile(buffer, originalMimeType, size) {
        try {
            // Check file size
            if (size > this.maxFileSize) {
                return {
                    isValid: false,
                    error: `File size exceeds maximum allowed size of ${this.maxFileSize / (1024 * 1024)}MB`,
                };
            }
            // Detect actual file type from buffer
            const detectedType = await (0, file_type_1.fileTypeFromBuffer)(buffer);
            const detectedMimeType = detectedType?.mime;
            // For text files, file-type might not detect them, so we allow the original mime type
            const mimeTypeToCheck = detectedMimeType || originalMimeType;
            // Check if mime type is allowed
            if (!this.allowedMimeTypes.has(mimeTypeToCheck)) {
                return {
                    isValid: false,
                    error: `File type ${mimeTypeToCheck} is not allowed`,
                    detectedMimeType: mimeTypeToCheck,
                };
            }
            // Basic security check - scan for malicious patterns
            const securityCheck = this.performSecurityScan(buffer);
            if (!securityCheck.isValid) {
                return securityCheck;
            }
            return {
                isValid: true,
                detectedMimeType: mimeTypeToCheck,
            };
        }
        catch (error) {
            logger_1.logger.error('Error validating file:', error);
            return {
                isValid: false,
                error: 'Failed to validate file',
            };
        }
    }
    performSecurityScan(buffer) {
        // Basic security scanning - check for suspicious patterns
        const content = buffer.toString('utf8', 0, Math.min(buffer.length, 1024));
        // Check for script tags and other potentially malicious content
        const suspiciousPatterns = [
            /<script[^>]*>/i,
            /javascript:/i,
            /vbscript:/i,
            /onload=/i,
            /onerror=/i,
        ];
        for (const pattern of suspiciousPatterns) {
            if (pattern.test(content)) {
                return {
                    isValid: false,
                    error: 'File contains potentially malicious content',
                };
            }
        }
        return { isValid: true };
    }
    async extractTextFromFile(s3Key, mimeType) {
        // In mock mode, return sample text
        if (env_1.env.S3_MOCK_MODE) {
            return this.generateMockExtractedText(mimeType);
        }
        // TODO: Implement actual text extraction for different file types
        // For now, return mock data
        return this.generateMockExtractedText(mimeType);
    }
    async extractFileMetadata(s3Key, mimeType, extractedText) {
        const checksum = crypto_1.default.createHash('md5').update(extractedText).digest('hex');
        const metadata = {
            ocrUsed: false,
            checksum,
            wordCount: extractedText.split(/\s+/).length,
            characterCount: extractedText.length,
        };
        // Add specific metadata based on file type
        if (mimeType === 'application/pdf') {
            metadata.pageCount = Math.ceil(extractedText.length / 2000); // Rough estimate
        }
        // Detect language (basic implementation)
        metadata.language = this.detectLanguage(extractedText);
        return metadata;
    }
    generateMockExtractedText(mimeType) {
        const mockTexts = {
            'application/pdf': `Course Syllabus: Introduction to Computer Science

Course Overview:
This course provides a comprehensive introduction to computer science fundamentals including programming, algorithms, data structures, and software engineering principles.

Learning Objectives:
1. Understand basic programming concepts
2. Learn fundamental algorithms and data structures
3. Develop problem-solving skills
4. Introduction to software engineering practices

Topics Covered:
- Variables and Data Types
- Control Structures
- Functions and Procedures
- Arrays and Lists
- Object-Oriented Programming
- Algorithms and Complexity
- Database Fundamentals
- Web Development Basics

Assessment:
- Midterm Exam: 30%
- Final Exam: 40%
- Programming Assignments: 20%
- Class Participation: 10%

Required Textbook:
"Introduction to Computer Science" by Smith & Johnson, 3rd Edition`,
            'text/plain': `Machine Learning Course Outline

Week 1-2: Introduction to ML
- What is Machine Learning?
- Types of Learning: Supervised, Unsupervised, Reinforcement
- Python for ML: NumPy, Pandas, Matplotlib

Week 3-4: Supervised Learning
- Linear Regression
- Logistic Regression
- Decision Trees
- Random Forest

Week 5-6: Unsupervised Learning
- K-Means Clustering
- Hierarchical Clustering
- Principal Component Analysis (PCA)

Week 7-8: Neural Networks
- Perceptron
- Multi-layer Perceptrons
- Backpropagation
- Deep Learning Basics

Final Project: Implement a complete ML pipeline`,
            'text/markdown': `# Data Structures and Algorithms

## Course Description
This course covers fundamental data structures and algorithms essential for computer science.

## Prerequisites
- Programming experience in at least one language
- Basic mathematics (discrete math recommended)

## Topics

### Data Structures
- Arrays and Dynamic Arrays
- Linked Lists
- Stacks and Queues
- Trees (Binary, BST, AVL)
- Hash Tables
- Graphs

### Algorithms
- Sorting Algorithms
- Searching Algorithms
- Graph Algorithms
- Dynamic Programming
- Greedy Algorithms

## Grading
| Component | Weight |
|-----------|--------|
| Homework  | 40%    |
| Midterm   | 25%    |
| Final     | 35%    |`,
            default: `Sample Course Content

This is a sample extracted text from an uploaded file. In a real implementation, this would contain the actual content extracted from the uploaded document.

The text extraction service would handle various file formats including PDF, Word documents, plain text, and markdown files.

Key topics that might be covered:
- Course objectives and learning outcomes
- Weekly schedule and topics
- Assessment methods and grading criteria
- Required materials and resources
- Important dates and deadlines`
        };
        return mockTexts[mimeType] || mockTexts.default;
    }
    detectLanguage(text) {
        // Very basic language detection - in production, use a proper library
        const englishWords = ['the', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for', 'of', 'with', 'by'];
        const words = text.toLowerCase().split(/\s+/);
        const englishWordCount = words.filter(word => englishWords.includes(word)).length;
        if (englishWordCount > words.length * 0.1) {
            return 'en';
        }
        return 'unknown';
    }
    async createTopic(data) {
        try {
            const topic = await prisma.topic.create({
                data: {
                    userId: data.userId,
                    title: data.title,
                    description: data.description,
                    subtopics: data.subtopics,
                    confidence: data.confidence,
                    estimatedMinutes: data.estimatedMinutes,
                    prerequisites: data.prerequisites,
                    resources: data.resources,
                },
            });
            logger_1.logger.info(`Created topic: ${topic.id} for user: ${data.userId}`);
            return topic;
        }
        catch (error) {
            logger_1.logger.error('Error creating topic:', error);
            throw new Error('Failed to create topic');
        }
    }
    async updateFileMetadata(fileId, metadata) {
        try {
            const file = await prisma.file.update({
                where: { id: fileId },
                data: {
                    metadata: {
                        ...metadata,
                    },
                },
            });
            logger_1.logger.info(`Updated metadata for file: ${fileId}`);
            return file;
        }
        catch (error) {
            logger_1.logger.error('Error updating file metadata:', error);
            throw new Error('Failed to update file metadata');
        }
    }
}
exports.fileService = new FileService();
//# sourceMappingURL=fileService.js.map