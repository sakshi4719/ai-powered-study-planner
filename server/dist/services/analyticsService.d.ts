import { PrismaClient } from '@prisma/client';
import { AnalyticsEvent, ProgressMetricsResponse, AnalyticsInsights, AnalyticsQuery, ProgressMetrics, ExportFormat } from '../schemas/analytics';
export declare class AnalyticsService {
    private prisma;
    constructor(prisma: PrismaClient);
    /**
     * Record an analytics event
     */
    recordEvent(userId: string, event: AnalyticsEvent): Promise<void>;
    /**
     * Get analytics events with filtering
     */
    getEvents(userId: string, query: AnalyticsQuery): Promise<{
        events: {
            id: string;
            createdAt: Date;
            userId: string;
            eventType: string;
            eventData: import("@prisma/client/runtime/library").JsonValue;
        }[];
        total: number;
        hasMore: boolean;
    }>;
    /**
     * Calculate comprehensive progress metrics
     */
    getProgressMetrics(userId: string, params: ProgressMetrics): Promise<ProgressMetricsResponse>;
    /**
     * Generate analytics insights and recommendations
     */
    generateInsights(userId: string): Promise<AnalyticsInsights>;
    /**
     * Export analytics data
     */
    exportData(userId: string, format: ExportFormat): Promise<string | object>;
    private calculateTotalStudyTime;
    private calculateStudyStreak;
    private calculateTopicsStudied;
    private calculateAverageQuizScore;
    private calculateStudyGoalProgress;
    private calculateWeeklyProgress;
    private calculateTopicPerformance;
    private calculateStudyPatterns;
    private identifyStrengths;
    private identifyWeaknesses;
    private generateRecommendations;
    private calculateTrends;
}
//# sourceMappingURL=analyticsService.d.ts.map