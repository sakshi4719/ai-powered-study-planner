import { PrismaClient } from '@prisma/client';
import { DashboardQuery, DashboardResponse, ActivityItem, Notification, QuickAction, CreateNotification } from '../schemas/dashboard';
export declare class DashboardService {
    private prisma;
    private analyticsService;
    constructor(prisma: PrismaClient);
    /**
     * Get comprehensive dashboard data
     */
    getDashboardData(userId: string, query: DashboardQuery): Promise<DashboardResponse>;
    /**
     * Get recent activity feed
     */
    getRecentActivity(userId: string, limit?: number): Promise<ActivityItem[]>;
    /**
     * Get user notifications
     */
    getNotifications(userId: string, limit?: number): Promise<Notification[]>;
    /**
     * Create a new notification
     */
    createNotification(userId: string, notification: CreateNotification): Promise<Notification>;
    /**
     * Mark notifications as read
     */
    markNotificationsRead(userId: string, notificationIds: string[]): Promise<number>;
    /**
     * Get quick actions for the user
     */
    getQuickActions(userId: string): Promise<QuickAction[]>;
    private getPeriodDays;
    private buildSummaryCards;
    private generateInsights;
    private getNextMilestone;
}
//# sourceMappingURL=dashboardService.d.ts.map