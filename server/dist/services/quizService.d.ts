import { QuizGenerationRequest, QuizQuestion, QuizSettings, QuizResults, QuizAnswer, QuizFilter } from '../schemas/quiz';
export declare class QuizService {
    /**
     * Generate a new quiz with questions from ML API or mock data
     */
    generateQuiz(userId: string, request: QuizGenerationRequest): Promise<{
        id: string;
        title: string;
        questions: {
            options: string[];
            id: string;
            text: string;
            correctIndex: number;
            explanation: string;
            difficulty: "easy" | "medium" | "hard";
            topicId: string;
            timeLimit?: number | undefined;
        }[];
        settings: QuizSettings;
        topicIds: string[];
        createdAt: Date;
    }>;
    /**
     * Generate questions using ML API
     */
    private generateQuestionsFromML;
    /**
     * Generate mock questions for development/testing
     */
    private generateMockQuestions;
    /**
     * Generate mock answer options
     */
    private generateMockOptions;
    /**
     * Submit quiz answers and calculate results
     */
    submitQuiz(userId: string, quizId: string, answers: QuizAnswer[]): Promise<QuizResults>;
    /**
     * Calculate quiz results and performance metrics
     */
    private calculateResults;
    /**
     * Get quiz by ID
     */
    getQuiz(userId: string, quizId: string): Promise<{
        id: string;
        title: string;
        questions: QuizQuestion[];
        settings: QuizSettings;
        results: QuizResults | null;
        topicIds: string[];
        createdAt: Date;
        completedAt: Date | null;
    }>;
    /**
     * Get user's quiz history with filtering
     */
    getQuizHistory(userId: string, filter: QuizFilter): Promise<{
        quizzes: {
            id: string;
            title: string;
            topicIds: string[];
            settings: QuizSettings;
            results: QuizResults | null;
            createdAt: Date;
            completedAt: Date | null;
            questionCount: number;
        }[];
        total: number;
        hasMore: boolean;
    }>;
    /**
     * Get quiz performance analytics
     */
    getQuizAnalytics(userId: string, topicIds?: string[]): Promise<{
        totalQuizzes: number;
        averageScore: number;
        totalTimeSpent: number;
        topicPerformance: Record<string, number>;
        recentScores: number[];
        difficultyBreakdown: {
            easy: number;
            medium: number;
            hard: number;
        };
    }>;
    /**
     * Delete a quiz
     */
    deleteQuiz(userId: string, quizId: string): Promise<void>;
    /**
     * Get quiz recommendations based on user performance
     */
    getQuizRecommendations(userId: string): Promise<{
        type: string;
        title: string;
        description: string;
        topicIds: string[];
        difficulty: string;
        questionCount: number;
    }[]>;
}
export declare const quizService: QuizService;
//# sourceMappingURL=quizService.d.ts.map