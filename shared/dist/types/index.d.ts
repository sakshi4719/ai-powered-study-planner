export interface APIResponse<T = any> {
    success: boolean;
    data?: T;
    error?: {
        code: string;
        message: string;
        details?: any;
        timestamp: string;
        requestId?: string;
    };
}
export interface User {
    id: string;
    name: string;
    email: string;
    emailVerified: boolean;
    preferences: UserPreferences;
    createdAt: string;
    updatedAt: string;
}
export interface UserPreferences {
    dailyStudyMinutes: number;
    theme: 'light' | 'dark' | 'system';
    notifications: NotificationSettings;
    timezone: string;
    language: string;
}
export interface NotificationSettings {
    email: boolean;
    push: boolean;
    studyReminders: boolean;
    weeklyReports: boolean;
}
export interface FileUpload {
    id: string;
    userId: string;
    filename: string;
    originalName: string;
    mimeType: string;
    size: number;
    status: 'uploading' | 'processing' | 'completed' | 'failed';
    extractedText?: string;
    metadata: FileMetadata;
    createdAt: string;
    processedAt?: string;
}
export interface FileMetadata {
    pageCount?: number;
    ocrUsed: boolean;
    language?: string;
    checksum: string;
    wordCount?: number;
    characterCount?: number;
}
export interface SignedUrlRequest {
    filename: string;
    contentType: string;
    size: number;
}
export interface SignedUrlResponse {
    fileId: string;
    signedUrl: string;
    s3Key: string;
    expiresIn: number;
}
export interface FileUploadProgress {
    fileId: string;
    filename: string;
    progress: number;
    status: 'uploading' | 'processing' | 'completed' | 'failed' | 'error';
    error?: string;
}
export interface FileValidationError {
    code: string;
    message: string;
    field?: string;
}
export interface Topic {
    id: string;
    userId: string;
    title: string;
    description: string;
    subtopics: string[];
    confidence: number;
    estimatedMinutes: number;
    masteryLevel: number;
    prerequisites: string[];
    resources: TopicResource[];
    userNotes?: string;
    createdAt: string;
    updatedAt: string;
}
export interface TopicResource {
    id: string;
    title: string;
    type: 'video' | 'article' | 'pdf' | 'exercise';
    url?: string;
    description: string;
    tags: string[];
}
export interface StudyPlan {
    id: string;
    userId: string;
    name: string;
    examDate?: string;
    totalMinutes: number;
    completedMinutes: number;
    days: PlanDay[];
    settings: PlanSettings;
    createdAt: string;
    updatedAt: string;
}
export interface PlanDay {
    date: string;
    tasks: PlanTask[];
    totalMinutes: number;
    completedMinutes: number;
}
export interface PlanTask {
    id: string;
    topicId: string;
    title: string;
    description: string;
    estimatedMinutes: number;
    actualMinutes?: number;
    status: 'pending' | 'in_progress' | 'completed' | 'skipped';
    dependencies: string[];
    resources: string[];
}
export interface PlanSettings {
    dailyMinutes: number;
    preferredTimes: string[];
    breakDuration: number;
    difficulty: 'easy' | 'medium' | 'hard';
}
export interface Quiz {
    id: string;
    userId: string;
    title: string;
    topicIds: string[];
    questions: QuizQuestion[];
    settings: QuizSettings;
    results?: QuizResults;
    createdAt: string;
    completedAt?: string;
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
export interface QuizSettings {
    questionCount: number;
    timeLimit?: number;
    difficulty: 'easy' | 'medium' | 'hard' | 'mixed';
    randomOrder: boolean;
    showExplanations: boolean;
}
export interface QuizResults {
    score: number;
    totalQuestions: number;
    correctAnswers: number;
    timeSpent: number;
    topicPerformance: Record<string, number>;
    answers: QuizAnswer[];
}
export interface QuizAnswer {
    questionId: string;
    selectedIndex: number;
    correct: boolean;
    timeSpent: number;
}
export interface AnalyticsEvent {
    id: string;
    userId: string;
    eventType: string;
    eventData: Record<string, any>;
    createdAt: string;
}
export interface StudySession {
    topicId: string;
    duration: number;
    completed: boolean;
    performance?: number;
}
export interface ProgressMetrics {
    totalStudyTime: number;
    topicsMastered: number;
    averageQuizScore: number;
    studyStreak: number;
    weeklyProgress: WeeklyProgress[];
}
export interface WeeklyProgress {
    week: string;
    studyTime: number;
    topicsCompleted: number;
    quizzesTaken: number;
}
export interface AnalysisRequest {
    fileId: string;
    options?: {
        extractTopics: boolean;
        generateQuestions: boolean;
        estimateTime: boolean;
    };
}
export interface AnalysisResponse {
    topics: Topic[];
    confidence: number;
    processingTime: number;
    metadata: {
        wordCount: number;
        language: string;
        complexity: 'low' | 'medium' | 'high';
    };
}
export interface JobResponse {
    jobId: string;
    status: 'pending' | 'processing' | 'completed' | 'failed';
    estimatedCompletion?: string;
}
export interface JobStatus {
    jobId: string;
    status: 'pending' | 'processing' | 'completed' | 'failed';
    progress: number;
    result?: AnalysisResponse;
    error?: string;
}
//# sourceMappingURL=index.d.ts.map