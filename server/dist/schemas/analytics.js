"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.exportFormatSchema = exports.progressMetricsSchema = exports.analyticsQuerySchema = exports.topicEventSchema = exports.quizEventSchema = exports.studySessionEventSchema = exports.analyticsEventSchema = exports.AnalyticsEventType = void 0;
const zod_1 = require("zod");
// Analytics event types
exports.AnalyticsEventType = zod_1.z.enum([
    'study_session_start',
    'study_session_end',
    'topic_viewed',
    'topic_mastered',
    'quiz_started',
    'quiz_completed',
    'quiz_question_answered',
    'study_plan_created',
    'study_plan_task_completed',
    'file_uploaded',
    'file_analyzed',
    'resource_viewed',
    'resource_saved',
    'login',
    'logout',
    'page_view'
]);
// Base analytics event schema
exports.analyticsEventSchema = zod_1.z.object({
    eventType: exports.AnalyticsEventType,
    eventData: zod_1.z.record(zod_1.z.any()).default({}),
});
// Study session event data
exports.studySessionEventSchema = zod_1.z.object({
    eventType: zod_1.z.literal('study_session_start').or(zod_1.z.literal('study_session_end')),
    eventData: zod_1.z.object({
        sessionId: zod_1.z.string(),
        topicId: zod_1.z.string().optional(),
        planTaskId: zod_1.z.string().optional(),
        duration: zod_1.z.number().optional(), // for session_end events
        completedTasks: zod_1.z.number().optional(),
    }),
});
// Quiz event data
exports.quizEventSchema = zod_1.z.object({
    eventType: zod_1.z.literal('quiz_started').or(zod_1.z.literal('quiz_completed')).or(zod_1.z.literal('quiz_question_answered')),
    eventData: zod_1.z.object({
        quizId: zod_1.z.string(),
        questionId: zod_1.z.string().optional(),
        topicId: zod_1.z.string().optional(),
        isCorrect: zod_1.z.boolean().optional(),
        timeSpent: zod_1.z.number().optional(),
        score: zod_1.z.number().optional(), // for completed events
        totalQuestions: zod_1.z.number().optional(),
    }),
});
// Topic event data
exports.topicEventSchema = zod_1.z.object({
    eventType: zod_1.z.literal('topic_viewed').or(zod_1.z.literal('topic_mastered')),
    eventData: zod_1.z.object({
        topicId: zod_1.z.string(),
        timeSpent: zod_1.z.number().optional(),
        masteryLevel: zod_1.z.number().optional(),
        confidence: zod_1.z.number().optional(),
    }),
});
// Analytics query parameters
exports.analyticsQuerySchema = zod_1.z.object({
    startDate: zod_1.z.string().datetime().optional(),
    endDate: zod_1.z.string().datetime().optional(),
    eventTypes: zod_1.z.array(exports.AnalyticsEventType).optional(),
    topicId: zod_1.z.string().optional(),
    limit: zod_1.z.coerce.number().min(1).max(1000).default(100),
    offset: zod_1.z.coerce.number().min(0).default(0),
});
// Progress metrics request
exports.progressMetricsSchema = zod_1.z.object({
    startDate: zod_1.z.string().datetime().optional(),
    endDate: zod_1.z.string().datetime().optional(),
    granularity: zod_1.z.enum(['day', 'week', 'month']).default('day'),
});
// Export format schema
exports.exportFormatSchema = zod_1.z.object({
    format: zod_1.z.enum(['csv', 'json']),
    startDate: zod_1.z.string().datetime().optional(),
    endDate: zod_1.z.string().datetime().optional(),
    eventTypes: zod_1.z.array(exports.AnalyticsEventType).optional(),
});
//# sourceMappingURL=analytics.js.map