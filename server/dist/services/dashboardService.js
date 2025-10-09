"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.DashboardService = void 0;
const analyticsService_1 = require("./analyticsService");
const logger_1 = require("../utils/logger");
class DashboardService {
    prisma;
    analyticsService;
    constructor(prisma) {
        this.prisma = prisma;
        this.analyticsService = new analyticsService_1.AnalyticsService(prisma);
    }
    /**
     * Get comprehensive dashboard data
     */
    async getDashboardData(userId, query) {
        try {
            const periodDays = this.getPeriodDays(query.period);
            const endDate = new Date();
            const startDate = new Date(endDate.getTime() - periodDays * 24 * 60 * 60 * 1000);
            // Get analytics metrics for the period
            const metrics = await this.analyticsService.getProgressMetrics(userId, {
                startDate: startDate.toISOString(),
                endDate: endDate.toISOString(),
                granularity: 'day',
            });
            // Get previous period metrics for comparison
            const prevStartDate = new Date(startDate.getTime() - periodDays * 24 * 60 * 60 * 1000);
            const prevMetrics = await this.analyticsService.getProgressMetrics(userId, {
                startDate: prevStartDate.toISOString(),
                endDate: startDate.toISOString(),
                granularity: 'day',
            });
            // Build summary cards with trend data
            const summary = await this.buildSummaryCards(metrics, prevMetrics, userId);
            // Get weekly progress (last 7 days)
            const weeklyProgress = metrics.weeklyProgress.slice(-7);
            // Get recent activity if requested
            const recentActivity = query.includeActivity
                ? await this.getRecentActivity(userId, 10)
                : [];
            // Get notifications if requested
            const notifications = query.includeNotifications
                ? await this.getNotifications(userId, 5)
                : [];
            // Get quick actions
            const quickActions = await this.getQuickActions(userId);
            // Generate insights
            const insights = await this.generateInsights(userId, metrics);
            return {
                summary,
                weeklyProgress,
                recentActivity,
                notifications,
                quickActions,
                insights,
            };
        }
        catch (error) {
            logger_1.logger.error('Failed to get dashboard data', { userId, query, error });
            throw error;
        }
    }
    /**
     * Get recent activity feed
     */
    async getRecentActivity(userId, limit = 20) {
        try {
            // Get recent analytics events
            const events = await this.prisma.analyticsEvent.findMany({
                where: { userId },
                orderBy: { createdAt: 'desc' },
                take: limit * 2, // Get more to filter and format
            });
            // Get recent files
            const recentFiles = await this.prisma.file.findMany({
                where: { userId },
                orderBy: { createdAt: 'desc' },
                take: 5,
            });
            // Get recent quizzes
            const recentQuizzes = await this.prisma.quiz.findMany({
                where: { userId, completedAt: { not: null } },
                orderBy: { completedAt: 'desc' },
                take: 5,
            });
            // Get recent study plans
            const recentPlans = await this.prisma.studyPlan.findMany({
                where: { userId },
                orderBy: { createdAt: 'desc' },
                take: 3,
            });
            const activities = [];
            // Process file uploads
            recentFiles.forEach(file => {
                activities.push({
                    id: `file-${file.id}`,
                    type: 'upload',
                    title: 'File Uploaded',
                    description: `Uploaded ${file.originalName}`,
                    timestamp: file.createdAt,
                    metadata: { fileId: file.id, filename: file.originalName },
                });
                if (file.processedAt) {
                    activities.push({
                        id: `analysis-${file.id}`,
                        type: 'analysis',
                        title: 'Analysis Completed',
                        description: `Analysis completed for ${file.originalName}`,
                        timestamp: file.processedAt,
                        metadata: { fileId: file.id, filename: file.originalName },
                    });
                }
            });
            // Process quiz completions
            recentQuizzes.forEach(quiz => {
                if (quiz.completedAt) {
                    const results = typeof quiz.results === 'string' ? JSON.parse(quiz.results) : quiz.results;
                    activities.push({
                        id: `quiz-${quiz.id}`,
                        type: 'quiz',
                        title: 'Quiz Completed',
                        description: `Scored ${results?.score || 0}% on ${quiz.title}`,
                        timestamp: quiz.completedAt,
                        metadata: { quizId: quiz.id, score: results?.score },
                    });
                }
            });
            // Process study plan creation
            recentPlans.forEach(plan => {
                activities.push({
                    id: `plan-${plan.id}`,
                    type: 'plan_created',
                    title: 'Study Plan Created',
                    description: `Created plan: ${plan.name}`,
                    timestamp: plan.createdAt,
                    metadata: { planId: plan.id, planName: plan.name },
                });
            });
            // Process analytics events for study sessions and topic mastery
            events.forEach(event => {
                if (event.eventType === 'study_session_end') {
                    const duration = event.eventData?.duration || 0;
                    activities.push({
                        id: `session-${event.id}`,
                        type: 'study_session',
                        title: 'Study Session Completed',
                        description: `Studied for ${Math.round(duration)} minutes`,
                        timestamp: event.createdAt,
                        metadata: { duration, topicId: event.eventData?.topicId },
                    });
                }
                else if (event.eventType === 'topic_mastered') {
                    activities.push({
                        id: `mastery-${event.id}`,
                        type: 'topic_mastered',
                        title: 'Topic Mastered',
                        description: `Mastered topic: ${event.eventData?.topicTitle || 'Unknown'}`,
                        timestamp: event.createdAt,
                        metadata: { topicId: event.eventData?.topicId },
                    });
                }
            });
            // Sort by timestamp and limit
            return activities
                .sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime())
                .slice(0, limit);
        }
        catch (error) {
            logger_1.logger.error('Failed to get recent activity', { userId, error });
            return [];
        }
    }
    /**
     * Get user notifications
     */
    async getNotifications(userId, limit = 10) {
        try {
            const notifications = await this.prisma.notification.findMany({
                where: {
                    userId,
                    OR: [
                        { expiresAt: null },
                        { expiresAt: { gt: new Date() } }
                    ]
                },
                orderBy: [
                    { priority: 'desc' },
                    { createdAt: 'desc' }
                ],
                take: limit,
            });
            return notifications.map(notification => ({
                id: notification.id,
                type: notification.type,
                title: notification.title,
                message: notification.message,
                priority: notification.priority,
                read: notification.read,
                actionUrl: notification.actionUrl || undefined,
                createdAt: notification.createdAt,
                expiresAt: notification.expiresAt || undefined,
            }));
        }
        catch (error) {
            logger_1.logger.error('Failed to get notifications', { userId, error });
            return [];
        }
    }
    /**
     * Create a new notification
     */
    async createNotification(userId, notification) {
        try {
            const created = await this.prisma.notification.create({
                data: {
                    userId,
                    type: notification.type,
                    title: notification.title,
                    message: notification.message,
                    priority: notification.priority,
                    actionUrl: notification.actionUrl,
                    expiresAt: notification.expiresAt ? new Date(notification.expiresAt) : null,
                },
            });
            return {
                id: created.id,
                type: created.type,
                title: created.title,
                message: created.message,
                priority: created.priority,
                read: created.read,
                actionUrl: created.actionUrl || undefined,
                createdAt: created.createdAt,
                expiresAt: created.expiresAt || undefined,
            };
        }
        catch (error) {
            logger_1.logger.error('Failed to create notification', { userId, notification, error });
            throw error;
        }
    }
    /**
     * Mark notifications as read
     */
    async markNotificationsRead(userId, notificationIds) {
        try {
            const result = await this.prisma.notification.updateMany({
                where: {
                    userId,
                    id: { in: notificationIds },
                },
                data: {
                    read: true,
                },
            });
            return result.count;
        }
        catch (error) {
            logger_1.logger.error('Failed to mark notifications as read', { userId, notificationIds, error });
            throw error;
        }
    }
    /**
     * Get quick actions for the user
     */
    async getQuickActions(userId) {
        try {
            // Get user's current state to determine relevant actions
            const [fileCount, topicCount, planCount, quizCount] = await Promise.all([
                this.prisma.file.count({ where: { userId } }),
                this.prisma.topic.count({ where: { userId } }),
                this.prisma.studyPlan.count({ where: { userId } }),
                this.prisma.quiz.count({ where: { userId, completedAt: { not: null } } }),
            ]);
            const actions = [
                {
                    id: 'upload-file',
                    title: 'Upload Syllabus',
                    description: 'Upload a new syllabus file for analysis',
                    icon: 'upload',
                    url: '/upload',
                    category: 'upload',
                    enabled: true,
                },
                {
                    id: 'take-quiz',
                    title: 'Take Quiz',
                    description: 'Test your knowledge with a quiz',
                    icon: 'quiz',
                    url: '/quiz',
                    category: 'quiz',
                    enabled: topicCount > 0,
                },
                {
                    id: 'view-topics',
                    title: 'Explore Topics',
                    description: 'Browse and study your topics',
                    icon: 'topics',
                    url: '/topics',
                    category: 'study',
                    enabled: topicCount > 0,
                },
                {
                    id: 'create-plan',
                    title: 'Create Study Plan',
                    description: 'Generate a personalized study plan',
                    icon: 'calendar',
                    url: '/plan',
                    category: 'plan',
                    enabled: topicCount > 0,
                },
                {
                    id: 'view-analytics',
                    title: 'View Analytics',
                    description: 'Check your progress and insights',
                    icon: 'chart',
                    url: '/analytics',
                    category: 'analytics',
                    enabled: quizCount > 0 || planCount > 0,
                },
                {
                    id: 'continue-plan',
                    title: 'Continue Study Plan',
                    description: 'Resume your current study plan',
                    icon: 'play',
                    url: '/plan',
                    category: 'study',
                    enabled: planCount > 0,
                },
            ];
            return actions.filter(action => action.enabled);
        }
        catch (error) {
            logger_1.logger.error('Failed to get quick actions', { userId, error });
            return [];
        }
    }
    // Private helper methods
    getPeriodDays(period) {
        switch (period) {
            case '7d': return 7;
            case '30d': return 30;
            case '90d': return 90;
            default: return 30;
        }
    }
    async buildSummaryCards(current, previous, userId) {
        // Calculate changes from previous period
        const studyTimeChange = previous.totalStudyTime > 0
            ? ((current.totalStudyTime - previous.totalStudyTime) / previous.totalStudyTime) * 100
            : 0;
        const scoreChange = previous.averageQuizScore > 0
            ? current.averageQuizScore - previous.averageQuizScore
            : 0;
        const masteryChange = previous.topicsMastered > 0
            ? ((current.topicsMastered - previous.topicsMastered) / previous.topicsMastered) * 100
            : 0;
        // Get user's weekly goal (default to 300 minutes if not set)
        const weeklyGoalMinutes = 300; // This would come from user preferences in a real app
        const weeklyStudyTime = current.weeklyProgress.slice(-7).reduce((sum, day) => sum + day.studyTime, 0);
        const weeklyGoalProgress = (weeklyStudyTime / weeklyGoalMinutes) * 100;
        return {
            studyStreak: {
                title: 'Study Streak',
                value: current.studyStreak,
                change: undefined, // Streaks don't have meaningful percentage changes
                trend: current.studyStreak > 0 ? 'up' : 'stable',
                unit: 'days',
            },
            totalStudyTime: {
                title: 'Total Study Time',
                value: Math.round(current.totalStudyTime),
                change: Math.round(studyTimeChange * 100) / 100,
                trend: studyTimeChange > 5 ? 'up' : studyTimeChange < -5 ? 'down' : 'stable',
                sparklineData: current.weeklyProgress.slice(-7).map((day) => day.studyTime),
                unit: 'minutes',
            },
            topicsMastered: {
                title: 'Topics Mastered',
                value: current.topicsMastered,
                change: Math.round(masteryChange * 100) / 100,
                trend: masteryChange > 0 ? 'up' : masteryChange < 0 ? 'down' : 'stable',
                unit: 'topics',
            },
            averageQuizScore: {
                title: 'Average Quiz Score',
                value: `${Math.round(current.averageQuizScore)}%`,
                change: Math.round(scoreChange * 100) / 100,
                trend: scoreChange > 5 ? 'up' : scoreChange < -5 ? 'down' : 'stable',
                unit: '%',
            },
            weeklyGoal: {
                title: 'Weekly Goal',
                value: `${Math.round(weeklyGoalProgress)}%`,
                change: undefined,
                trend: weeklyGoalProgress >= 100 ? 'up' : weeklyGoalProgress >= 80 ? 'stable' : 'down',
                sparklineData: current.weeklyProgress.slice(-7).map((day) => day.studyTime),
                unit: '%',
            },
        };
    }
    async generateInsights(userId, metrics) {
        try {
            const insights = await this.analyticsService.generateInsights(userId);
            let primaryInsight = 'Keep up the great work with your studies!';
            if (metrics.studyStreak >= 7) {
                primaryInsight = `Excellent! You're on a ${metrics.studyStreak}-day study streak.`;
            }
            else if (metrics.averageQuizScore >= 80) {
                primaryInsight = `Great job! Your quiz average of ${Math.round(metrics.averageQuizScore)}% shows strong understanding.`;
            }
            else if (metrics.totalStudyTime >= 300) {
                primaryInsight = `You've put in ${Math.round(metrics.totalStudyTime)} minutes of study time this period!`;
            }
            const nextMilestone = this.getNextMilestone(metrics);
            return {
                primaryInsight,
                recommendations: insights.recommendations.slice(0, 3),
                nextMilestone,
            };
        }
        catch (error) {
            logger_1.logger.error('Failed to generate insights', { userId, error });
            return {
                primaryInsight: 'Keep studying to unlock insights!',
                recommendations: ['Upload a syllabus to get started', 'Take your first quiz', 'Create a study plan'],
                nextMilestone: undefined,
            };
        }
    }
    getNextMilestone(metrics) {
        if (metrics.studyStreak < 7) {
            return `${7 - metrics.studyStreak} more days to reach a 7-day streak`;
        }
        else if (metrics.studyStreak < 30) {
            return `${30 - metrics.studyStreak} more days to reach a 30-day streak`;
        }
        else if (metrics.topicsMastered < 10) {
            return `${10 - metrics.topicsMastered} more topics to master 10 topics`;
        }
        else if (metrics.averageQuizScore < 90) {
            return `Improve quiz average by ${Math.round(90 - metrics.averageQuizScore)}% to reach 90%`;
        }
        return undefined;
    }
}
exports.DashboardService = DashboardService;
//# sourceMappingURL=dashboardService.js.map