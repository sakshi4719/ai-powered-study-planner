import { z } from 'zod';
export declare const AnalyticsEventType: z.ZodEnum<["study_session_start", "study_session_end", "topic_viewed", "topic_mastered", "quiz_started", "quiz_completed", "quiz_question_answered", "study_plan_created", "study_plan_task_completed", "file_uploaded", "file_analyzed", "resource_viewed", "resource_saved", "login", "logout", "page_view"]>;
export declare const analyticsEventSchema: z.ZodObject<{
    eventType: z.ZodEnum<["study_session_start", "study_session_end", "topic_viewed", "topic_mastered", "quiz_started", "quiz_completed", "quiz_question_answered", "study_plan_created", "study_plan_task_completed", "file_uploaded", "file_analyzed", "resource_viewed", "resource_saved", "login", "logout", "page_view"]>;
    eventData: z.ZodDefault<z.ZodRecord<z.ZodString, z.ZodAny>>;
}, "strip", z.ZodTypeAny, {
    eventType: "quiz_completed" | "file_uploaded" | "topic_viewed" | "study_session_start" | "study_session_end" | "topic_mastered" | "quiz_started" | "quiz_question_answered" | "study_plan_created" | "study_plan_task_completed" | "file_analyzed" | "resource_viewed" | "resource_saved" | "login" | "logout" | "page_view";
    eventData: Record<string, any>;
}, {
    eventType: "quiz_completed" | "file_uploaded" | "topic_viewed" | "study_session_start" | "study_session_end" | "topic_mastered" | "quiz_started" | "quiz_question_answered" | "study_plan_created" | "study_plan_task_completed" | "file_analyzed" | "resource_viewed" | "resource_saved" | "login" | "logout" | "page_view";
    eventData?: Record<string, any> | undefined;
}>;
export declare const studySessionEventSchema: z.ZodObject<{
    eventType: z.ZodUnion<[z.ZodLiteral<"study_session_start">, z.ZodLiteral<"study_session_end">]>;
    eventData: z.ZodObject<{
        sessionId: z.ZodString;
        topicId: z.ZodOptional<z.ZodString>;
        planTaskId: z.ZodOptional<z.ZodString>;
        duration: z.ZodOptional<z.ZodNumber>;
        completedTasks: z.ZodOptional<z.ZodNumber>;
    }, "strip", z.ZodTypeAny, {
        sessionId: string;
        topicId?: string | undefined;
        duration?: number | undefined;
        planTaskId?: string | undefined;
        completedTasks?: number | undefined;
    }, {
        sessionId: string;
        topicId?: string | undefined;
        duration?: number | undefined;
        planTaskId?: string | undefined;
        completedTasks?: number | undefined;
    }>;
}, "strip", z.ZodTypeAny, {
    eventType: "study_session_start" | "study_session_end";
    eventData: {
        sessionId: string;
        topicId?: string | undefined;
        duration?: number | undefined;
        planTaskId?: string | undefined;
        completedTasks?: number | undefined;
    };
}, {
    eventType: "study_session_start" | "study_session_end";
    eventData: {
        sessionId: string;
        topicId?: string | undefined;
        duration?: number | undefined;
        planTaskId?: string | undefined;
        completedTasks?: number | undefined;
    };
}>;
export declare const quizEventSchema: z.ZodObject<{
    eventType: z.ZodUnion<[z.ZodUnion<[z.ZodLiteral<"quiz_started">, z.ZodLiteral<"quiz_completed">]>, z.ZodLiteral<"quiz_question_answered">]>;
    eventData: z.ZodObject<{
        quizId: z.ZodString;
        questionId: z.ZodOptional<z.ZodString>;
        topicId: z.ZodOptional<z.ZodString>;
        isCorrect: z.ZodOptional<z.ZodBoolean>;
        timeSpent: z.ZodOptional<z.ZodNumber>;
        score: z.ZodOptional<z.ZodNumber>;
        totalQuestions: z.ZodOptional<z.ZodNumber>;
    }, "strip", z.ZodTypeAny, {
        quizId: string;
        topicId?: string | undefined;
        score?: number | undefined;
        questionId?: string | undefined;
        timeSpent?: number | undefined;
        isCorrect?: boolean | undefined;
        totalQuestions?: number | undefined;
    }, {
        quizId: string;
        topicId?: string | undefined;
        score?: number | undefined;
        questionId?: string | undefined;
        timeSpent?: number | undefined;
        isCorrect?: boolean | undefined;
        totalQuestions?: number | undefined;
    }>;
}, "strip", z.ZodTypeAny, {
    eventType: "quiz_completed" | "quiz_started" | "quiz_question_answered";
    eventData: {
        quizId: string;
        topicId?: string | undefined;
        score?: number | undefined;
        questionId?: string | undefined;
        timeSpent?: number | undefined;
        isCorrect?: boolean | undefined;
        totalQuestions?: number | undefined;
    };
}, {
    eventType: "quiz_completed" | "quiz_started" | "quiz_question_answered";
    eventData: {
        quizId: string;
        topicId?: string | undefined;
        score?: number | undefined;
        questionId?: string | undefined;
        timeSpent?: number | undefined;
        isCorrect?: boolean | undefined;
        totalQuestions?: number | undefined;
    };
}>;
export declare const topicEventSchema: z.ZodObject<{
    eventType: z.ZodUnion<[z.ZodLiteral<"topic_viewed">, z.ZodLiteral<"topic_mastered">]>;
    eventData: z.ZodObject<{
        topicId: z.ZodString;
        timeSpent: z.ZodOptional<z.ZodNumber>;
        masteryLevel: z.ZodOptional<z.ZodNumber>;
        confidence: z.ZodOptional<z.ZodNumber>;
    }, "strip", z.ZodTypeAny, {
        topicId: string;
        confidence?: number | undefined;
        masteryLevel?: number | undefined;
        timeSpent?: number | undefined;
    }, {
        topicId: string;
        confidence?: number | undefined;
        masteryLevel?: number | undefined;
        timeSpent?: number | undefined;
    }>;
}, "strip", z.ZodTypeAny, {
    eventType: "topic_viewed" | "topic_mastered";
    eventData: {
        topicId: string;
        confidence?: number | undefined;
        masteryLevel?: number | undefined;
        timeSpent?: number | undefined;
    };
}, {
    eventType: "topic_viewed" | "topic_mastered";
    eventData: {
        topicId: string;
        confidence?: number | undefined;
        masteryLevel?: number | undefined;
        timeSpent?: number | undefined;
    };
}>;
export declare const analyticsQuerySchema: z.ZodObject<{
    startDate: z.ZodOptional<z.ZodString>;
    endDate: z.ZodOptional<z.ZodString>;
    eventTypes: z.ZodOptional<z.ZodArray<z.ZodEnum<["study_session_start", "study_session_end", "topic_viewed", "topic_mastered", "quiz_started", "quiz_completed", "quiz_question_answered", "study_plan_created", "study_plan_task_completed", "file_uploaded", "file_analyzed", "resource_viewed", "resource_saved", "login", "logout", "page_view"]>, "many">>;
    topicId: z.ZodOptional<z.ZodString>;
    limit: z.ZodDefault<z.ZodNumber>;
    offset: z.ZodDefault<z.ZodNumber>;
}, "strip", z.ZodTypeAny, {
    limit: number;
    offset: number;
    startDate?: string | undefined;
    endDate?: string | undefined;
    topicId?: string | undefined;
    eventTypes?: ("quiz_completed" | "file_uploaded" | "topic_viewed" | "study_session_start" | "study_session_end" | "topic_mastered" | "quiz_started" | "quiz_question_answered" | "study_plan_created" | "study_plan_task_completed" | "file_analyzed" | "resource_viewed" | "resource_saved" | "login" | "logout" | "page_view")[] | undefined;
}, {
    limit?: number | undefined;
    offset?: number | undefined;
    startDate?: string | undefined;
    endDate?: string | undefined;
    topicId?: string | undefined;
    eventTypes?: ("quiz_completed" | "file_uploaded" | "topic_viewed" | "study_session_start" | "study_session_end" | "topic_mastered" | "quiz_started" | "quiz_question_answered" | "study_plan_created" | "study_plan_task_completed" | "file_analyzed" | "resource_viewed" | "resource_saved" | "login" | "logout" | "page_view")[] | undefined;
}>;
export declare const progressMetricsSchema: z.ZodObject<{
    startDate: z.ZodOptional<z.ZodString>;
    endDate: z.ZodOptional<z.ZodString>;
    granularity: z.ZodDefault<z.ZodEnum<["day", "week", "month"]>>;
}, "strip", z.ZodTypeAny, {
    granularity: "week" | "day" | "month";
    startDate?: string | undefined;
    endDate?: string | undefined;
}, {
    startDate?: string | undefined;
    endDate?: string | undefined;
    granularity?: "week" | "day" | "month" | undefined;
}>;
export declare const exportFormatSchema: z.ZodObject<{
    format: z.ZodEnum<["csv", "json"]>;
    startDate: z.ZodOptional<z.ZodString>;
    endDate: z.ZodOptional<z.ZodString>;
    eventTypes: z.ZodOptional<z.ZodArray<z.ZodEnum<["study_session_start", "study_session_end", "topic_viewed", "topic_mastered", "quiz_started", "quiz_completed", "quiz_question_answered", "study_plan_created", "study_plan_task_completed", "file_uploaded", "file_analyzed", "resource_viewed", "resource_saved", "login", "logout", "page_view"]>, "many">>;
}, "strip", z.ZodTypeAny, {
    format: "json" | "csv";
    startDate?: string | undefined;
    endDate?: string | undefined;
    eventTypes?: ("quiz_completed" | "file_uploaded" | "topic_viewed" | "study_session_start" | "study_session_end" | "topic_mastered" | "quiz_started" | "quiz_question_answered" | "study_plan_created" | "study_plan_task_completed" | "file_analyzed" | "resource_viewed" | "resource_saved" | "login" | "logout" | "page_view")[] | undefined;
}, {
    format: "json" | "csv";
    startDate?: string | undefined;
    endDate?: string | undefined;
    eventTypes?: ("quiz_completed" | "file_uploaded" | "topic_viewed" | "study_session_start" | "study_session_end" | "topic_mastered" | "quiz_started" | "quiz_question_answered" | "study_plan_created" | "study_plan_task_completed" | "file_analyzed" | "resource_viewed" | "resource_saved" | "login" | "logout" | "page_view")[] | undefined;
}>;
export type AnalyticsEvent = z.infer<typeof analyticsEventSchema>;
export type StudySessionEvent = z.infer<typeof studySessionEventSchema>;
export type QuizEvent = z.infer<typeof quizEventSchema>;
export type TopicEvent = z.infer<typeof topicEventSchema>;
export type AnalyticsQuery = z.infer<typeof analyticsQuerySchema>;
export type ProgressMetrics = z.infer<typeof progressMetricsSchema>;
export type ExportFormat = z.infer<typeof exportFormatSchema>;
export interface ProgressMetricsResponse {
    totalStudyTime: number;
    studyStreak: number;
    topicsStudied: number;
    topicsMastered: number;
    quizzesCompleted: number;
    averageQuizScore: number;
    studyGoalProgress: number;
    weeklyProgress: Array<{
        date: string;
        studyTime: number;
        topicsStudied: number;
        quizzesCompleted: number;
    }>;
    topicPerformance: Array<{
        topicId: string;
        topicTitle: string;
        timeSpent: number;
        masteryLevel: number;
        quizScore: number;
    }>;
    studyPatterns: {
        preferredStudyHours: number[];
        averageSessionLength: number;
        mostProductiveDays: string[];
    };
}
export interface AnalyticsInsights {
    strengths: string[];
    weaknesses: string[];
    recommendations: string[];
    trends: {
        studyTimeChange: number;
        performanceChange: number;
        consistencyScore: number;
    };
}
//# sourceMappingURL=analytics.d.ts.map