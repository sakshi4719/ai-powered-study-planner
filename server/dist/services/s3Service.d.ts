declare class S3Service {
    private s3Client;
    private bucketName;
    private mockMode;
    constructor();
    generateSignedUploadUrl(key: string, contentType: string, expiresIn?: number): Promise<string>;
    generateSignedDownloadUrl(key: string, expiresIn?: number): Promise<string>;
    deleteFile(key: string): Promise<void>;
    generateFileKey(userId: string, originalFilename: string): string;
}
export declare const s3Service: S3Service;
export {};
//# sourceMappingURL=s3Service.d.ts.map