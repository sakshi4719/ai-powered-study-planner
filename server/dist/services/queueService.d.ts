import { Queue, Job } from 'bullmq';
export declare let fileProcessingQueue: Queue | null;
export interface FileProcessingJobData {
    fileId: string;
    userId: string;
    s3Key: string;
    originalName: string;
    mimeType: string;
}
export declare const queueService: {
    addFileProcessingJob(data: FileProcessingJobData): Promise<Job<FileProcessingJobData> | null>;
    getJobStatus(jobId: string): Promise<any>;
    getQueueStats(): Promise<any>;
    getRecentJobs(limit?: number, status?: string): Promise<any[]>;
    cleanQueue(): Promise<void>;
};
//# sourceMappingURL=queueService.d.ts.map