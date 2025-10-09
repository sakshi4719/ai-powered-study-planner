import { z } from 'zod';
export declare const dashboardQuerySchema: z.ZodObject<{
    period: z.ZodDefault<z.ZodOptional<z.ZodEnum<["7d", "30d", "90d"]>>>;
    includeActivity: z.ZodDefault<z.ZodOptional<z.ZodBoolean>>;
    includeNotifications: z.ZodDefault<z.ZodOptional<z.ZodBoolean>>;
}, "strip", z.ZodTypeAny, {
    period: "7d" | "30d" | "90d";
    includeActivity: boolean;
    includeNotifications: boolean;
}, {
    period?: "7d" | "30d" | "90d" | undefined;
    includeActivity?: boolean | undefined;
    includeNotifications?: boolean | undefined;
}>;
export declare const activityItemSchema: z.ZodObject<{
    id: z.ZodString;
    type: z.ZodEnum<["upload", "analysis", "quiz", "study_session", "topic_mastered", "plan_created"]>;
    title: z.ZodString;
    description: z.ZodOptional<z.ZodString>;
    timestamp: z.ZodDate;
    metadata: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodAny>>;
}, "strip", z.ZodTypeAny, {
    type: "quiz" | "study_session" | "topic_mastered" | "upload" | "analysis" | "plan_created";
    id: string;
    title: string;
    timestamp: Date;
    description?: string | undefined;
    metadata?: Record<string, any> | undefined;
}, {
    type: "quiz" | "study_session" | "topic_mastered" | "upload" | "analysis" | "plan_created";
    id: string;
    title: string;
    timestamp: Date;
    description?: string | undefined;
    metadata?: Record<string, any> | undefined;
}>;
export declare const notificationSchema: z.ZodObject<{
    id: z.ZodString;
    type: z.ZodEnum<["reminder", "achievement", "recommendation", "system"]>;
    title: z.ZodString;
    message: z.ZodString;
    priority: z.ZodDefault<z.ZodEnum<["low", "medium", "high"]>>;
    read: z.ZodDefault<z.ZodBoolean>;
    actionUrl: z.ZodOptional<z.ZodString>;
    createdAt: z.ZodDate;
    expiresAt: z.ZodOptional<z.ZodDate>;
}, "strip", z.ZodTypeAny, {
    message: string;
    type: "system" | "reminder" | "achievement" | "recommendation";
    id: string;
    createdAt: Date;
    title: string;
    priority: "medium" | "low" | "high";
    read: boolean;
    actionUrl?: string | undefined;
    expiresAt?: Date | undefined;
}, {
    message: string;
    type: "system" | "reminder" | "achievement" | "recommendation";
    id: string;
    createdAt: Date;
    title: string;
    priority?: "medium" | "low" | "high" | undefined;
    read?: boolean | undefined;
    actionUrl?: string | undefined;
    expiresAt?: Date | undefined;
}>;
export declare const summaryCardSchema: z.ZodObject<{
    title: z.ZodString;
    value: z.ZodUnion<[z.ZodString, z.ZodNumber]>;
    change: z.ZodOptional<z.ZodNumber>;
    trend: z.ZodOptional<z.ZodEnum<["up", "down", "stable"]>>;
    sparklineData: z.ZodOptional<z.ZodArray<z.ZodNumber, "many">>;
    unit: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    value: string | number;
    title: string;
    change?: number | undefined;
    trend?: "up" | "down" | "stable" | undefined;
    sparklineData?: number[] | undefined;
    unit?: string | undefined;
}, {
    value: string | number;
    title: string;
    change?: number | undefined;
    trend?: "up" | "down" | "stable" | undefined;
    sparklineData?: number[] | undefined;
    unit?: string | undefined;
}>;
export declare const quickActionSchema: z.ZodObject<{
    id: z.ZodString;
    title: z.ZodString;
    description: z.ZodString;
    icon: z.ZodString;
    url: z.ZodString;
    category: z.ZodEnum<["upload", "study", "quiz", "plan", "analytics"]>;
    enabled: z.ZodDefault<z.ZodBoolean>;
}, "strip", z.ZodTypeAny, {
    id: string;
    description: string;
    url: string;
    title: string;
    icon: string;
    category: "quiz" | "analytics" | "upload" | "study" | "plan";
    enabled: boolean;
}, {
    id: string;
    description: string;
    url: string;
    title: string;
    icon: string;
    category: "quiz" | "analytics" | "upload" | "study" | "plan";
    enabled?: boolean | undefined;
}>;
export declare const dashboardResponseSchema: z.ZodObject<{
    summary: z.ZodObject<{
        studyStreak: z.ZodObject<{
            title: z.ZodString;
            value: z.ZodUnion<[z.ZodString, z.ZodNumber]>;
            change: z.ZodOptional<z.ZodNumber>;
            trend: z.ZodOptional<z.ZodEnum<["up", "down", "stable"]>>;
            sparklineData: z.ZodOptional<z.ZodArray<z.ZodNumber, "many">>;
            unit: z.ZodOptional<z.ZodString>;
        }, "strip", z.ZodTypeAny, {
            value: string | number;
            title: string;
            change?: number | undefined;
            trend?: "up" | "down" | "stable" | undefined;
            sparklineData?: number[] | undefined;
            unit?: string | undefined;
        }, {
            value: string | number;
            title: string;
            change?: number | undefined;
            trend?: "up" | "down" | "stable" | undefined;
            sparklineData?: number[] | undefined;
            unit?: string | undefined;
        }>;
        totalStudyTime: z.ZodObject<{
            title: z.ZodString;
            value: z.ZodUnion<[z.ZodString, z.ZodNumber]>;
            change: z.ZodOptional<z.ZodNumber>;
            trend: z.ZodOptional<z.ZodEnum<["up", "down", "stable"]>>;
            sparklineData: z.ZodOptional<z.ZodArray<z.ZodNumber, "many">>;
            unit: z.ZodOptional<z.ZodString>;
        }, "strip", z.ZodTypeAny, {
            value: string | number;
            title: string;
            change?: number | undefined;
            trend?: "up" | "down" | "stable" | undefined;
            sparklineData?: number[] | undefined;
            unit?: string | undefined;
        }, {
            value: string | number;
            title: string;
            change?: number | undefined;
            trend?: "up" | "down" | "stable" | undefined;
            sparklineData?: number[] | undefined;
            unit?: string | undefined;
        }>;
        topicsMastered: z.ZodObject<{
            title: z.ZodString;
            value: z.ZodUnion<[z.ZodString, z.ZodNumber]>;
            change: z.ZodOptional<z.ZodNumber>;
            trend: z.ZodOptional<z.ZodEnum<["up", "down", "stable"]>>;
            sparklineData: z.ZodOptional<z.ZodArray<z.ZodNumber, "many">>;
            unit: z.ZodOptional<z.ZodString>;
        }, "strip", z.ZodTypeAny, {
            value: string | number;
            title: string;
            change?: number | undefined;
            trend?: "up" | "down" | "stable" | undefined;
            sparklineData?: number[] | undefined;
            unit?: string | undefined;
        }, {
            value: string | number;
            title: string;
            change?: number | undefined;
            trend?: "up" | "down" | "stable" | undefined;
            sparklineData?: number[] | undefined;
            unit?: string | undefined;
        }>;
        averageQuizScore: z.ZodObject<{
            title: z.ZodString;
            value: z.ZodUnion<[z.ZodString, z.ZodNumber]>;
            change: z.ZodOptional<z.ZodNumber>;
            trend: z.ZodOptional<z.ZodEnum<["up", "down", "stable"]>>;
            sparklineData: z.ZodOptional<z.ZodArray<z.ZodNumber, "many">>;
            unit: z.ZodOptional<z.ZodString>;
        }, "strip", z.ZodTypeAny, {
            value: string | number;
            title: string;
            change?: number | undefined;
            trend?: "up" | "down" | "stable" | undefined;
            sparklineData?: number[] | undefined;
            unit?: string | undefined;
        }, {
            value: string | number;
            title: string;
            change?: number | undefined;
            trend?: "up" | "down" | "stable" | undefined;
            sparklineData?: number[] | undefined;
            unit?: string | undefined;
        }>;
        weeklyGoal: z.ZodObject<{
            title: z.ZodString;
            value: z.ZodUnion<[z.ZodString, z.ZodNumber]>;
            change: z.ZodOptional<z.ZodNumber>;
            trend: z.ZodOptional<z.ZodEnum<["up", "down", "stable"]>>;
            sparklineData: z.ZodOptional<z.ZodArray<z.ZodNumber, "many">>;
            unit: z.ZodOptional<z.ZodString>;
        }, "strip", z.ZodTypeAny, {
            value: string | number;
            title: string;
            change?: number | undefined;
            trend?: "up" | "down" | "stable" | undefined;
            sparklineData?: number[] | undefined;
            unit?: string | undefined;
        }, {
            value: string | number;
            title: string;
            change?: number | undefined;
            trend?: "up" | "down" | "stable" | undefined;
            sparklineData?: number[] | undefined;
            unit?: string | undefined;
        }>;
    }, "strip", z.ZodTypeAny, {
        totalStudyTime: {
            value: string | number;
            title: string;
            change?: number | undefined;
            trend?: "up" | "down" | "stable" | undefined;
            sparklineData?: number[] | undefined;
            unit?: string | undefined;
        };
        studyStreak: {
            value: string | number;
            title: string;
            change?: number | undefined;
            trend?: "up" | "down" | "stable" | undefined;
            sparklineData?: number[] | undefined;
            unit?: string | undefined;
        };
        topicsMastered: {
            value: string | number;
            title: string;
            change?: number | undefined;
            trend?: "up" | "down" | "stable" | undefined;
            sparklineData?: number[] | undefined;
            unit?: string | undefined;
        };
        averageQuizScore: {
            value: string | number;
            title: string;
            change?: number | undefined;
            trend?: "up" | "down" | "stable" | undefined;
            sparklineData?: number[] | undefined;
            unit?: string | undefined;
        };
        weeklyGoal: {
            value: string | number;
            title: string;
            change?: number | undefined;
            trend?: "up" | "down" | "stable" | undefined;
            sparklineData?: number[] | undefined;
            unit?: string | undefined;
        };
    }, {
        totalStudyTime: {
            value: string | number;
            title: string;
            change?: number | undefined;
            trend?: "up" | "down" | "stable" | undefined;
            sparklineData?: number[] | undefined;
            unit?: string | undefined;
        };
        studyStreak: {
            value: string | number;
            title: string;
            change?: number | undefined;
            trend?: "up" | "down" | "stable" | undefined;
            sparklineData?: number[] | undefined;
            unit?: string | undefined;
        };
        topicsMastered: {
            value: string | number;
            title: string;
            change?: number | undefined;
            trend?: "up" | "down" | "stable" | undefined;
            sparklineData?: number[] | undefined;
            unit?: string | undefined;
        };
        averageQuizScore: {
            value: string | number;
            title: string;
            change?: number | undefined;
            trend?: "up" | "down" | "stable" | undefined;
            sparklineData?: number[] | undefined;
            unit?: string | undefined;
        };
        weeklyGoal: {
            value: string | number;
            title: string;
            change?: number | undefined;
            trend?: "up" | "down" | "stable" | undefined;
            sparklineData?: number[] | undefined;
            unit?: string | undefined;
        };
    }>;
    weeklyProgress: z.ZodArray<z.ZodObject<{
        date: z.ZodString;
        studyTime: z.ZodNumber;
        topicsStudied: z.ZodNumber;
        quizzesCompleted: z.ZodNumber;
    }, "strip", z.ZodTypeAny, {
        date: string;
        topicsStudied: number;
        quizzesCompleted: number;
        studyTime: number;
    }, {
        date: string;
        topicsStudied: number;
        quizzesCompleted: number;
        studyTime: number;
    }>, "many">;
    recentActivity: z.ZodArray<z.ZodObject<{
        id: z.ZodString;
        type: z.ZodEnum<["upload", "analysis", "quiz", "study_session", "topic_mastered", "plan_created"]>;
        title: z.ZodString;
        description: z.ZodOptional<z.ZodString>;
        timestamp: z.ZodDate;
        metadata: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodAny>>;
    }, "strip", z.ZodTypeAny, {
        type: "quiz" | "study_session" | "topic_mastered" | "upload" | "analysis" | "plan_created";
        id: string;
        title: string;
        timestamp: Date;
        description?: string | undefined;
        metadata?: Record<string, any> | undefined;
    }, {
        type: "quiz" | "study_session" | "topic_mastered" | "upload" | "analysis" | "plan_created";
        id: string;
        title: string;
        timestamp: Date;
        description?: string | undefined;
        metadata?: Record<string, any> | undefined;
    }>, "many">;
    notifications: z.ZodArray<z.ZodObject<{
        id: z.ZodString;
        type: z.ZodEnum<["reminder", "achievement", "recommendation", "system"]>;
        title: z.ZodString;
        message: z.ZodString;
        priority: z.ZodDefault<z.ZodEnum<["low", "medium", "high"]>>;
        read: z.ZodDefault<z.ZodBoolean>;
        actionUrl: z.ZodOptional<z.ZodString>;
        createdAt: z.ZodDate;
        expiresAt: z.ZodOptional<z.ZodDate>;
    }, "strip", z.ZodTypeAny, {
        message: string;
        type: "system" | "reminder" | "achievement" | "recommendation";
        id: string;
        createdAt: Date;
        title: string;
        priority: "medium" | "low" | "high";
        read: boolean;
        actionUrl?: string | undefined;
        expiresAt?: Date | undefined;
    }, {
        message: string;
        type: "system" | "reminder" | "achievement" | "recommendation";
        id: string;
        createdAt: Date;
        title: string;
        priority?: "medium" | "low" | "high" | undefined;
        read?: boolean | undefined;
        actionUrl?: string | undefined;
        expiresAt?: Date | undefined;
    }>, "many">;
    quickActions: z.ZodArray<z.ZodObject<{
        id: z.ZodString;
        title: z.ZodString;
        description: z.ZodString;
        icon: z.ZodString;
        url: z.ZodString;
        category: z.ZodEnum<["upload", "study", "quiz", "plan", "analytics"]>;
        enabled: z.ZodDefault<z.ZodBoolean>;
    }, "strip", z.ZodTypeAny, {
        id: string;
        description: string;
        url: string;
        title: string;
        icon: string;
        category: "quiz" | "analytics" | "upload" | "study" | "plan";
        enabled: boolean;
    }, {
        id: string;
        description: string;
        url: string;
        title: string;
        icon: string;
        category: "quiz" | "analytics" | "upload" | "study" | "plan";
        enabled?: boolean | undefined;
    }>, "many">;
    insights: z.ZodObject<{
        primaryInsight: z.ZodString;
        recommendations: z.ZodArray<z.ZodString, "many">;
        nextMilestone: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
        recommendations: string[];
        primaryInsight: string;
        nextMilestone?: string | undefined;
    }, {
        recommendations: string[];
        primaryInsight: string;
        nextMilestone?: string | undefined;
    }>;
}, "strip", z.ZodTypeAny, {
    notifications: {
        message: string;
        type: "system" | "reminder" | "achievement" | "recommendation";
        id: string;
        createdAt: Date;
        title: string;
        priority: "medium" | "low" | "high";
        read: boolean;
        actionUrl?: string | undefined;
        expiresAt?: Date | undefined;
    }[];
    weeklyProgress: {
        date: string;
        topicsStudied: number;
        quizzesCompleted: number;
        studyTime: number;
    }[];
    summary: {
        totalStudyTime: {
            value: string | number;
            title: string;
            change?: number | undefined;
            trend?: "up" | "down" | "stable" | undefined;
            sparklineData?: number[] | undefined;
            unit?: string | undefined;
        };
        studyStreak: {
            value: string | number;
            title: string;
            change?: number | undefined;
            trend?: "up" | "down" | "stable" | undefined;
            sparklineData?: number[] | undefined;
            unit?: string | undefined;
        };
        topicsMastered: {
            value: string | number;
            title: string;
            change?: number | undefined;
            trend?: "up" | "down" | "stable" | undefined;
            sparklineData?: number[] | undefined;
            unit?: string | undefined;
        };
        averageQuizScore: {
            value: string | number;
            title: string;
            change?: number | undefined;
            trend?: "up" | "down" | "stable" | undefined;
            sparklineData?: number[] | undefined;
            unit?: string | undefined;
        };
        weeklyGoal: {
            value: string | number;
            title: string;
            change?: number | undefined;
            trend?: "up" | "down" | "stable" | undefined;
            sparklineData?: number[] | undefined;
            unit?: string | undefined;
        };
    };
    recentActivity: {
        type: "quiz" | "study_session" | "topic_mastered" | "upload" | "analysis" | "plan_created";
        id: string;
        title: string;
        timestamp: Date;
        description?: string | undefined;
        metadata?: Record<string, any> | undefined;
    }[];
    quickActions: {
        id: string;
        description: string;
        url: string;
        title: string;
        icon: string;
        category: "quiz" | "analytics" | "upload" | "study" | "plan";
        enabled: boolean;
    }[];
    insights: {
        recommendations: string[];
        primaryInsight: string;
        nextMilestone?: string | undefined;
    };
}, {
    notifications: {
        message: string;
        type: "system" | "reminder" | "achievement" | "recommendation";
        id: string;
        createdAt: Date;
        title: string;
        priority?: "medium" | "low" | "high" | undefined;
        read?: boolean | undefined;
        actionUrl?: string | undefined;
        expiresAt?: Date | undefined;
    }[];
    weeklyProgress: {
        date: string;
        topicsStudied: number;
        quizzesCompleted: number;
        studyTime: number;
    }[];
    summary: {
        totalStudyTime: {
            value: string | number;
            title: string;
            change?: number | undefined;
            trend?: "up" | "down" | "stable" | undefined;
            sparklineData?: number[] | undefined;
            unit?: string | undefined;
        };
        studyStreak: {
            value: string | number;
            title: string;
            change?: number | undefined;
            trend?: "up" | "down" | "stable" | undefined;
            sparklineData?: number[] | undefined;
            unit?: string | undefined;
        };
        topicsMastered: {
            value: string | number;
            title: string;
            change?: number | undefined;
            trend?: "up" | "down" | "stable" | undefined;
            sparklineData?: number[] | undefined;
            unit?: string | undefined;
        };
        averageQuizScore: {
            value: string | number;
            title: string;
            change?: number | undefined;
            trend?: "up" | "down" | "stable" | undefined;
            sparklineData?: number[] | undefined;
            unit?: string | undefined;
        };
        weeklyGoal: {
            value: string | number;
            title: string;
            change?: number | undefined;
            trend?: "up" | "down" | "stable" | undefined;
            sparklineData?: number[] | undefined;
            unit?: string | undefined;
        };
    };
    recentActivity: {
        type: "quiz" | "study_session" | "topic_mastered" | "upload" | "analysis" | "plan_created";
        id: string;
        title: string;
        timestamp: Date;
        description?: string | undefined;
        metadata?: Record<string, any> | undefined;
    }[];
    quickActions: {
        id: string;
        description: string;
        url: string;
        title: string;
        icon: string;
        category: "quiz" | "analytics" | "upload" | "study" | "plan";
        enabled?: boolean | undefined;
    }[];
    insights: {
        recommendations: string[];
        primaryInsight: string;
        nextMilestone?: string | undefined;
    };
}>;
export type DashboardQuery = z.infer<typeof dashboardQuerySchema>;
export type ActivityItem = z.infer<typeof activityItemSchema>;
export type Notification = z.infer<typeof notificationSchema>;
export type SummaryCard = z.infer<typeof summaryCardSchema>;
export type QuickAction = z.infer<typeof quickActionSchema>;
export type DashboardResponse = z.infer<typeof dashboardResponseSchema>;
export declare const createNotificationSchema: z.ZodObject<{
    type: z.ZodEnum<["reminder", "achievement", "recommendation", "system"]>;
    title: z.ZodString;
    message: z.ZodString;
    priority: z.ZodDefault<z.ZodEnum<["low", "medium", "high"]>>;
    actionUrl: z.ZodOptional<z.ZodString>;
    expiresAt: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    message: string;
    type: "system" | "reminder" | "achievement" | "recommendation";
    title: string;
    priority: "medium" | "low" | "high";
    actionUrl?: string | undefined;
    expiresAt?: string | undefined;
}, {
    message: string;
    type: "system" | "reminder" | "achievement" | "recommendation";
    title: string;
    priority?: "medium" | "low" | "high" | undefined;
    actionUrl?: string | undefined;
    expiresAt?: string | undefined;
}>;
export declare const markNotificationReadSchema: z.ZodObject<{
    notificationIds: z.ZodArray<z.ZodString, "many">;
}, "strip", z.ZodTypeAny, {
    notificationIds: string[];
}, {
    notificationIds: string[];
}>;
export type CreateNotification = z.infer<typeof createNotificationSchema>;
export type MarkNotificationRead = z.infer<typeof markNotificationReadSchema>;
//# sourceMappingURL=dashboard.d.ts.map