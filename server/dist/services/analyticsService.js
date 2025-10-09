"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AnalyticsService = void 0;
const logger_1 = require("../utils/logger");
class AnalyticsService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    /**
     * Record an analytics event
     */
    async recordEvent(userId, event) {
        try {
            await this.prisma.analyticsEvent.create({
                data: {
                    userId,
                    eventType: event.eventType,
                    eventData: event.eventData || {},
                },
            });
        }
        catch (error) {
            logger_1.logger.error('Failed to record analytics event', { userId, event, error });
            throw error;
        }
    }
    /**
     * Get analytics events with filtering
     */
    async getEvents(userId, query) {
        const where = { userId };
        if (query.startDate || query.endDate) {
            where.createdAt = {};
            if (query.startDate)
                where.createdAt.gte = new Date(query.startDate);
            if (query.endDate)
                where.createdAt.lte = new Date(query.endDate);
        }
        if (query.eventTypes && query.eventTypes.length > 0) {
            where.eventType = { in: query.eventTypes };
        }
        if (query.topicId) {
            where.eventData = {
                path: ['topicId'],
                equals: query.topicId,
            };
        }
        const events = await this.prisma.analyticsEvent.findMany({
            where,
            orderBy: { createdAt: 'desc' },
            take: query.limit,
            skip: query.offset,
        });
        const total = await this.prisma.analyticsEvent.count({ where });
        return {
            events,
            total,
            hasMore: query.offset + query.limit < total,
        };
    }
    /**
     * Calculate comprehensive progress metrics
     */
    async getProgressMetrics(userId, params) {
        const endDate = params.endDate ? new Date(params.endDate) : new Date();
        const startDate = params.startDate ? new Date(params.startDate) : new Date(endDate.getTime() - 30 * 24 * 60 * 60 * 1000); // 30 days ago
        // Get all relevant events in the date range
        const events = await this.prisma.analyticsEvent.findMany({
            where: {
                userId,
                createdAt: {
                    gte: startDate,
                    lte: endDate,
                },
            },
            orderBy: { createdAt: 'asc' },
        });
        // Get user's topics for reference
        const topics = await this.prisma.topic.findMany({
            where: { userId },
            select: { id: true, title: true, masteryLevel: true },
        });
        // Get user's quizzes for reference
        const quizzes = await this.prisma.quiz.findMany({
            where: { userId },
            select: { id: true, results: true, completedAt: true },
        });
        // Calculate metrics
        const totalStudyTime = this.calculateTotalStudyTime(events);
        const studyStreak = this.calculateStudyStreak(events, endDate);
        const topicsStudied = this.calculateTopicsStudied(events);
        const topicsMastered = topics.filter(t => Number(t.masteryLevel) >= 0.8).length;
        const quizzesCompleted = quizzes.filter(q => q.completedAt).length;
        const averageQuizScore = this.calculateAverageQuizScore(quizzes);
        const studyGoalProgress = this.calculateStudyGoalProgress(totalStudyTime, userId);
        const weeklyProgress = this.calculateWeeklyProgress(events, startDate, endDate, params.granularity);
        const topicPerformance = this.calculateTopicPerformance(events, topics, quizzes);
        const studyPatterns = this.calculateStudyPatterns(events);
        return {
            totalStudyTime,
            studyStreak,
            topicsStudied,
            topicsMastered,
            quizzesCompleted,
            averageQuizScore,
            studyGoalProgress,
            weeklyProgress,
            topicPerformance,
            studyPatterns,
        };
    }
    /**
     * Generate analytics insights and recommendations
     */
    async generateInsights(userId) {
        const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
        const sixtyDaysAgo = new Date(Date.now() - 60 * 24 * 60 * 60 * 1000);
        // Get recent and historical metrics for comparison
        const recentMetrics = await this.getProgressMetrics(userId, {
            startDate: thirtyDaysAgo.toISOString(),
            endDate: new Date().toISOString(),
            granularity: 'day',
        });
        const historicalMetrics = await this.getProgressMetrics(userId, {
            startDate: sixtyDaysAgo.toISOString(),
            endDate: thirtyDaysAgo.toISOString(),
            granularity: 'day',
        });
        const strengths = this.identifyStrengths(recentMetrics);
        const weaknesses = this.identifyWeaknesses(recentMetrics);
        const recommendations = this.generateRecommendations(recentMetrics, weaknesses);
        const trends = this.calculateTrends(recentMetrics, historicalMetrics);
        return {
            strengths,
            weaknesses,
            recommendations,
            trends,
        };
    }
    /**
     * Export analytics data
     */
    async exportData(userId, format) {
        const query = {
            startDate: format.startDate,
            endDate: format.endDate,
            eventTypes: format.eventTypes,
            limit: 10000, // Large limit for export
            offset: 0,
        };
        const { events } = await this.getEvents(userId, query);
        if (format.format === 'json') {
            return {
                exportDate: new Date().toISOString(),
                userId,
                totalEvents: events.length,
                events: events.map(event => ({
                    id: event.id,
                    eventType: event.eventType,
                    eventData: event.eventData,
                    createdAt: event.createdAt,
                })),
            };
        }
        // CSV format
        const csvHeader = 'ID,Event Type,Event Data,Created At\n';
        const csvRows = events.map(event => `${event.id},"${event.eventType}","${JSON.stringify(event.eventData).replace(/"/g, '""')}","${event.createdAt.toISOString()}"`).join('\n');
        return csvHeader + csvRows;
    }
    // Private helper methods
    calculateTotalStudyTime(events) {
        const studySessions = events.filter(e => e.eventType === 'study_session_end');
        return studySessions.reduce((total, session) => {
            const duration = session.eventData?.duration || 0;
            return total + duration;
        }, 0);
    }
    calculateStudyStreak(events, endDate) {
        const studyDays = new Set();
        events.forEach(event => {
            if (['study_session_start', 'study_session_end', 'topic_viewed'].includes(event.eventType)) {
                const date = new Date(event.createdAt).toDateString();
                studyDays.add(date);
            }
        });
        let streak = 0;
        const currentDate = new Date(endDate);
        while (studyDays.has(currentDate.toDateString())) {
            streak++;
            currentDate.setDate(currentDate.getDate() - 1);
        }
        return streak;
    }
    calculateTopicsStudied(events) {
        const topicIds = new Set();
        events.forEach(event => {
            if (event.eventData?.topicId) {
                topicIds.add(event.eventData.topicId);
            }
        });
        return topicIds.size;
    }
    calculateAverageQuizScore(quizzes) {
        const completedQuizzes = quizzes.filter(q => q.completedAt && q.results);
        if (completedQuizzes.length === 0)
            return 0;
        const totalScore = completedQuizzes.reduce((sum, quiz) => {
            const results = typeof quiz.results === 'string' ? JSON.parse(quiz.results) : quiz.results;
            return sum + (results?.score || 0);
        }, 0);
        return Math.round((totalScore / completedQuizzes.length) * 100) / 100;
    }
    calculateStudyGoalProgress(totalStudyTime, userId) {
        // Assume a default goal of 30 minutes per day (900 minutes per month)
        // In a real implementation, this would come from user preferences
        const monthlyGoal = 900; // minutes
        return Math.min((totalStudyTime / monthlyGoal) * 100, 100);
    }
    calculateWeeklyProgress(events, startDate, endDate, granularity) {
        const progress = [];
        const current = new Date(startDate);
        const intervalDays = granularity === 'week' ? 7 : granularity === 'month' ? 30 : 1;
        while (current <= endDate) {
            const intervalEnd = new Date(current);
            intervalEnd.setDate(intervalEnd.getDate() + intervalDays - 1);
            const intervalEvents = events.filter(e => {
                const eventDate = new Date(e.createdAt);
                return eventDate >= current && eventDate <= intervalEnd;
            });
            const studyTime = this.calculateTotalStudyTime(intervalEvents);
            const topicsStudied = this.calculateTopicsStudied(intervalEvents);
            const quizzesCompleted = intervalEvents.filter(e => e.eventType === 'quiz_completed').length;
            progress.push({
                date: current.toISOString().split('T')[0],
                studyTime,
                topicsStudied,
                quizzesCompleted,
            });
            current.setDate(current.getDate() + intervalDays);
        }
        return progress;
    }
    calculateTopicPerformance(events, topics, quizzes) {
        const topicMap = new Map(topics.map(t => [t.id, t]));
        const topicStats = new Map();
        // Initialize topic stats
        topics.forEach(topic => {
            topicStats.set(topic.id, {
                topicId: topic.id,
                topicTitle: topic.title,
                timeSpent: 0,
                masteryLevel: Number(topic.masteryLevel),
                quizScore: 0,
                quizCount: 0,
            });
        });
        // Calculate time spent per topic
        events.forEach(event => {
            const topicId = event.eventData?.topicId;
            if (topicId && topicStats.has(topicId)) {
                const stats = topicStats.get(topicId);
                if (event.eventType === 'study_session_end') {
                    stats.timeSpent += event.eventData?.duration || 0;
                }
            }
        });
        // Calculate quiz scores per topic
        quizzes.forEach(quiz => {
            if (quiz.results && quiz.completedAt) {
                const results = typeof quiz.results === 'string' ? JSON.parse(quiz.results) : quiz.results;
                const topicIds = typeof quiz.topicIds === 'string' ? JSON.parse(quiz.topicIds) : quiz.topicIds;
                topicIds.forEach((topicId) => {
                    if (topicStats.has(topicId)) {
                        const stats = topicStats.get(topicId);
                        stats.quizScore += results.score || 0;
                        stats.quizCount += 1;
                    }
                });
            }
        });
        // Calculate average quiz scores
        Array.from(topicStats.values()).forEach(stats => {
            if (stats.quizCount > 0) {
                stats.quizScore = Math.round((stats.quizScore / stats.quizCount) * 100) / 100;
            }
        });
        return Array.from(topicStats.values());
    }
    calculateStudyPatterns(events) {
        const hourCounts = new Array(24).fill(0);
        const dayCounts = new Map();
        const sessionLengths = [];
        events.forEach(event => {
            const hour = new Date(event.createdAt).getHours();
            const day = new Date(event.createdAt).toLocaleDateString('en-US', { weekday: 'long' });
            if (['study_session_start', 'topic_viewed'].includes(event.eventType)) {
                hourCounts[hour]++;
                dayCounts.set(day, (dayCounts.get(day) || 0) + 1);
            }
            if (event.eventType === 'study_session_end' && event.eventData?.duration) {
                sessionLengths.push(event.eventData.duration);
            }
        });
        const preferredStudyHours = hourCounts
            .map((count, hour) => ({ hour, count }))
            .sort((a, b) => b.count - a.count)
            .slice(0, 3)
            .map(item => item.hour);
        const averageSessionLength = sessionLengths.length > 0
            ? Math.round(sessionLengths.reduce((sum, length) => sum + length, 0) / sessionLengths.length)
            : 0;
        const mostProductiveDays = Array.from(dayCounts.entries())
            .sort(([, a], [, b]) => b - a)
            .slice(0, 3)
            .map(([day]) => day);
        return {
            preferredStudyHours,
            averageSessionLength,
            mostProductiveDays,
        };
    }
    identifyStrengths(metrics) {
        const strengths = [];
        if (metrics.studyStreak >= 7) {
            strengths.push(`Excellent consistency with a ${metrics.studyStreak}-day study streak`);
        }
        if (metrics.averageQuizScore >= 80) {
            strengths.push(`Strong quiz performance with ${metrics.averageQuizScore}% average score`);
        }
        if (metrics.topicsMastered >= 5) {
            strengths.push(`Good progress with ${metrics.topicsMastered} topics mastered`);
        }
        if (metrics.studyGoalProgress >= 80) {
            strengths.push(`On track with study goals at ${Math.round(metrics.studyGoalProgress)}% completion`);
        }
        return strengths;
    }
    identifyWeaknesses(metrics) {
        const weaknesses = [];
        if (metrics.studyStreak < 3) {
            weaknesses.push('Inconsistent study schedule - try to study daily');
        }
        if (metrics.averageQuizScore < 60) {
            weaknesses.push('Quiz scores could be improved - review weak topics');
        }
        if (metrics.totalStudyTime < 300) { // Less than 5 hours in the period
            weaknesses.push('Low total study time - consider increasing daily study duration');
        }
        if (metrics.studyPatterns.averageSessionLength < 15) {
            weaknesses.push('Short study sessions - try longer focused sessions');
        }
        return weaknesses;
    }
    generateRecommendations(metrics, weaknesses) {
        const recommendations = [];
        if (weaknesses.some(w => w.includes('Inconsistent'))) {
            recommendations.push('Set a daily study reminder and start with just 15 minutes per day');
        }
        if (weaknesses.some(w => w.includes('Quiz scores'))) {
            const weakTopics = metrics.topicPerformance
                .filter(t => t.quizScore < 60)
                .slice(0, 3)
                .map(t => t.topicTitle);
            if (weakTopics.length > 0) {
                recommendations.push(`Focus on reviewing: ${weakTopics.join(', ')}`);
            }
        }
        if (weaknesses.some(w => w.includes('Low total study time'))) {
            recommendations.push('Try the Pomodoro technique: 25 minutes of focused study followed by a 5-minute break');
        }
        if (metrics.studyPatterns.preferredStudyHours.length > 0) {
            const bestHour = metrics.studyPatterns.preferredStudyHours[0];
            const timeStr = bestHour < 12 ? `${bestHour}:00 AM` : `${bestHour - 12}:00 PM`;
            recommendations.push(`Your most productive time appears to be around ${timeStr} - schedule important topics then`);
        }
        return recommendations;
    }
    calculateTrends(recent, historical) {
        const studyTimeChange = historical.totalStudyTime > 0
            ? ((recent.totalStudyTime - historical.totalStudyTime) / historical.totalStudyTime) * 100
            : 0;
        const performanceChange = historical.averageQuizScore > 0
            ? recent.averageQuizScore - historical.averageQuizScore
            : 0;
        const consistencyScore = Math.min((recent.studyStreak / 30) * 100, 100); // Max 30 days
        return {
            studyTimeChange: Math.round(studyTimeChange * 100) / 100,
            performanceChange: Math.round(performanceChange * 100) / 100,
            consistencyScore: Math.round(consistencyScore * 100) / 100,
        };
    }
}
exports.AnalyticsService = AnalyticsService;
//# sourceMappingURL=analyticsService.js.map