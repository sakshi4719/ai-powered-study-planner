export interface FileMetadata {
    pageCount?: number;
    ocrUsed: boolean;
    language?: string;
    checksum: string;
    wordCount?: number;
    characterCount?: number;
}
export interface FileValidationResult {
    isValid: boolean;
    error?: string;
    detectedMimeType?: string;
}
declare class FileService {
    private allowedMimeTypes;
    private maxFileSize;
    constructor();
    createFile(data: {
        userId: string;
        filename: string;
        originalName: string;
        mimeType: string;
        size: number;
        s3Key: string;
    }): Promise<{
        status: string;
        filename: string;
        id: string;
        createdAt: Date;
        userId: string;
        metadata: import("@prisma/client/runtime/library").JsonValue;
        originalName: string;
        mimeType: string;
        size: bigint;
        s3Key: string;
        extractedText: string | null;
        processedAt: Date | null;
    }>;
    getFileById(fileId: string, userId?: string): Promise<({
        user: {
            name: string;
            email: string;
            id: string;
        };
    } & {
        status: string;
        filename: string;
        id: string;
        createdAt: Date;
        userId: string;
        metadata: import("@prisma/client/runtime/library").JsonValue;
        originalName: string;
        mimeType: string;
        size: bigint;
        s3Key: string;
        extractedText: string | null;
        processedAt: Date | null;
    }) | null>;
    getUserFiles(userId: string, page?: number, limit?: number): Promise<{
        files: {
            status: string;
            filename: string;
            id: string;
            createdAt: Date;
            userId: string;
            metadata: import("@prisma/client/runtime/library").JsonValue;
            originalName: string;
            mimeType: string;
            size: bigint;
            s3Key: string;
            extractedText: string | null;
            processedAt: Date | null;
        }[];
        total: number;
        page: number;
        limit: number;
        totalPages: number;
    }>;
    updateFileStatus(fileId: string, status: string): Promise<{
        status: string;
        filename: string;
        id: string;
        createdAt: Date;
        userId: string;
        metadata: import("@prisma/client/runtime/library").JsonValue;
        originalName: string;
        mimeType: string;
        size: bigint;
        s3Key: string;
        extractedText: string | null;
        processedAt: Date | null;
    }>;
    updateFileContent(fileId: string, extractedText: string, metadata: FileMetadata): Promise<{
        status: string;
        filename: string;
        id: string;
        createdAt: Date;
        userId: string;
        metadata: import("@prisma/client/runtime/library").JsonValue;
        originalName: string;
        mimeType: string;
        size: bigint;
        s3Key: string;
        extractedText: string | null;
        processedAt: Date | null;
    }>;
    deleteFile(fileId: string, userId: string): Promise<void>;
    validateFile(buffer: Buffer, originalMimeType: string, size: number): Promise<FileValidationResult>;
    private performSecurityScan;
    extractTextFromFile(s3Key: string, mimeType: string): Promise<string>;
    extractFileMetadata(s3Key: string, mimeType: string, extractedText: string): Promise<FileMetadata>;
    private generateMockExtractedText;
    private detectLanguage;
    createTopic(data: {
        userId: string;
        title: string;
        description: string;
        subtopics: string[];
        confidence: number;
        estimatedMinutes: number;
        prerequisites: string[];
        resources: any[];
    }): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        resources: import("@prisma/client/runtime/library").JsonValue;
        userId: string;
        prerequisites: import("@prisma/client/runtime/library").JsonValue;
        description: string | null;
        title: string;
        subtopics: import("@prisma/client/runtime/library").JsonValue;
        confidence: import("@prisma/client/runtime/library").Decimal;
        estimatedMinutes: number;
        masteryLevel: import("@prisma/client/runtime/library").Decimal;
        userNotes: string | null;
    }>;
    updateFileMetadata(fileId: string, metadata: any): Promise<{
        status: string;
        filename: string;
        id: string;
        createdAt: Date;
        userId: string;
        metadata: import("@prisma/client/runtime/library").JsonValue;
        originalName: string;
        mimeType: string;
        size: bigint;
        s3Key: string;
        extractedText: string | null;
        processedAt: Date | null;
    }>;
}
export declare const fileService: FileService;
export {};
//# sourceMappingURL=fileService.d.ts.map