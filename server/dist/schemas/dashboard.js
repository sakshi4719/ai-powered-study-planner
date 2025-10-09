"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.markNotificationReadSchema = exports.createNotificationSchema = exports.dashboardResponseSchema = exports.quickActionSchema = exports.summaryCardSchema = exports.notificationSchema = exports.activityItemSchema = exports.dashboardQuerySchema = void 0;
const zod_1 = require("zod");
// Dashboard summary request schema
exports.dashboardQuerySchema = zod_1.z.object({
    period: zod_1.z.enum(['7d', '30d', '90d']).optional().default('30d'),
    includeActivity: zod_1.z.boolean().optional().default(true),
    includeNotifications: zod_1.z.boolean().optional().default(true),
});
// Activity feed item schema
exports.activityItemSchema = zod_1.z.object({
    id: zod_1.z.string(),
    type: zod_1.z.enum(['upload', 'analysis', 'quiz', 'study_session', 'topic_mastered', 'plan_created']),
    title: zod_1.z.string(),
    description: zod_1.z.string().optional(),
    timestamp: zod_1.z.date(),
    metadata: zod_1.z.record(zod_1.z.any()).optional(),
});
// Notification schema
exports.notificationSchema = zod_1.z.object({
    id: zod_1.z.string(),
    type: zod_1.z.enum(['reminder', 'achievement', 'recommendation', 'system']),
    title: zod_1.z.string(),
    message: zod_1.z.string(),
    priority: zod_1.z.enum(['low', 'medium', 'high']).default('medium'),
    read: zod_1.z.boolean().default(false),
    actionUrl: zod_1.z.string().optional(),
    createdAt: zod_1.z.date(),
    expiresAt: zod_1.z.date().optional(),
});
// Summary card data schema
exports.summaryCardSchema = zod_1.z.object({
    title: zod_1.z.string(),
    value: zod_1.z.union([zod_1.z.string(), zod_1.z.number()]),
    change: zod_1.z.number().optional(), // Percentage change from previous period
    trend: zod_1.z.enum(['up', 'down', 'stable']).optional(),
    sparklineData: zod_1.z.array(zod_1.z.number()).optional(),
    unit: zod_1.z.string().optional(),
});
// Quick action schema
exports.quickActionSchema = zod_1.z.object({
    id: zod_1.z.string(),
    title: zod_1.z.string(),
    description: zod_1.z.string(),
    icon: zod_1.z.string(),
    url: zod_1.z.string(),
    category: zod_1.z.enum(['upload', 'study', 'quiz', 'plan', 'analytics']),
    enabled: zod_1.z.boolean().default(true),
});
// Dashboard response schema
exports.dashboardResponseSchema = zod_1.z.object({
    summary: zod_1.z.object({
        studyStreak: exports.summaryCardSchema,
        totalStudyTime: exports.summaryCardSchema,
        topicsMastered: exports.summaryCardSchema,
        averageQuizScore: exports.summaryCardSchema,
        weeklyGoal: exports.summaryCardSchema,
    }),
    weeklyProgress: zod_1.z.array(zod_1.z.object({
        date: zod_1.z.string(),
        studyTime: zod_1.z.number(),
        topicsStudied: zod_1.z.number(),
        quizzesCompleted: zod_1.z.number(),
    })),
    recentActivity: zod_1.z.array(exports.activityItemSchema),
    notifications: zod_1.z.array(exports.notificationSchema),
    quickActions: zod_1.z.array(exports.quickActionSchema),
    insights: zod_1.z.object({
        primaryInsight: zod_1.z.string(),
        recommendations: zod_1.z.array(zod_1.z.string()),
        nextMilestone: zod_1.z.string().optional(),
    }),
});
// Create notification request schema
exports.createNotificationSchema = zod_1.z.object({
    type: zod_1.z.enum(['reminder', 'achievement', 'recommendation', 'system']),
    title: zod_1.z.string().min(1).max(100),
    message: zod_1.z.string().min(1).max(500),
    priority: zod_1.z.enum(['low', 'medium', 'high']).default('medium'),
    actionUrl: zod_1.z.string().url().optional(),
    expiresAt: zod_1.z.string().datetime().optional(),
});
// Mark notification as read schema
exports.markNotificationReadSchema = zod_1.z.object({
    notificationIds: zod_1.z.array(zod_1.z.string()),
});
//# sourceMappingURL=dashboard.js.map