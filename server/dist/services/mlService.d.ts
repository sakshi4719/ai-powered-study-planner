import { Queue } from 'bullmq';
export interface AnalysisRequest {
    fileId: string;
    userId: string;
    content: string;
    filename: string;
    options?: {
        extractTopics?: boolean;
        generateQuiz?: boolean;
        estimateTime?: boolean;
        async?: boolean;
    };
}
export interface AnalysisResponse {
    topics: Topic[];
    keyConcepts: string[];
    estimatedStudyTime: number;
    confidence: number;
    summary: string;
}
export interface Topic {
    id: string;
    title: string;
    description: string;
    subtopics: string[];
    confidence: number;
    estimatedMinutes: number;
    prerequisites: string[];
    resources: TopicResource[];
}
export interface TopicResource {
    id: string;
    title: string;
    type: 'video' | 'article' | 'pdf' | 'exercise';
    url?: string;
    description: string;
    tags: string[];
}
export interface JobResponse {
    jobId: string;
    status: 'pending' | 'processing' | 'completed' | 'failed';
    estimatedCompletion?: Date;
}
export interface JobStatus {
    jobId: string;
    status: 'pending' | 'processing' | 'completed' | 'failed';
    progress: number;
    result?: AnalysisResponse;
    error?: string;
    createdAt: Date;
    updatedAt: Date;
}
export interface QuizGenerationRequest {
    topicIds: string[];
    questionCount: number;
    difficulty: 'easy' | 'medium' | 'hard';
    questionTypes?: string[];
}
export interface QuizResponse {
    questions: QuizQuestion[];
    metadata: {
        totalQuestions: number;
        difficulty: string;
        estimatedTime: number;
    };
}
export interface QuizQuestion {
    id: string;
    text: string;
    options: string[];
    correctIndex: number;
    explanation: string;
    difficulty: 'easy' | 'medium' | 'hard';
    topicId: string;
    timeLimit?: number;
}
export interface MLResult {
    success: boolean;
    data?: AnalysisResponse;
    error?: string;
}
export interface MLHealthStatus {
    status: 'healthy' | 'degraded' | 'unhealthy';
    responseTime: number;
    lastCheck: Date;
    version?: string;
}
export declare class MLServiceError extends Error {
    code: string;
    message: string;
    retryable: boolean;
    originalError?: Error | undefined;
    constructor(code: string, message: string, retryable?: boolean, originalError?: Error | undefined);
}
export declare const mlJobQueue: Queue<any, any, string, any, any, string>;
declare class MLService {
    private client;
    private mockMode;
    constructor();
    private handleMLError;
    analyzeContent(request: AnalysisRequest): Promise<AnalysisResponse | JobResponse>;
    private createAnalysisJob;
    getJobStatus(jobId: string): Promise<JobStatus | null>;
    private mapJobStatus;
    generateQuiz(request: QuizGenerationRequest): Promise<QuizResponse>;
    handleCallback(jobId: string, result: MLResult): Promise<void>;
    healthCheck(): Promise<MLHealthStatus>;
    private retryMLRequest;
    private transformMLResponse;
    private getMockAnalysisResponse;
    private getMockQuizResponse;
}
export declare const mlService: MLService;
export {};
//# sourceMappingURL=mlService.d.ts.map