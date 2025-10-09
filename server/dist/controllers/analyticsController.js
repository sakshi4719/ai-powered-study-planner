"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.recordBulkEvents = exports.getDashboardSummary = exports.exportAnalytics = exports.getInsights = exports.getProgressMetrics = exports.getAnalytics = exports.recordEvent = void 0;
const client_1 = require("@prisma/client");
const analyticsService_1 = require("../services/analyticsService");
const analytics_1 = require("../schemas/analytics");
const logger_1 = require("../utils/logger");
const prisma = new client_1.PrismaClient();
const analyticsService = new analyticsService_1.AnalyticsService(prisma);
/**
 * Record an analytics event
 */
const recordEvent = async (req, res) => {
    try {
        const userId = req.user?.id;
        if (!userId) {
            return res.status(401).json({ success: false, error: 'Unauthorized' });
        }
        const validatedData = analytics_1.analyticsEventSchema.parse(req.body);
        await analyticsService.recordEvent(userId, validatedData);
        res.json({ success: true });
    }
    catch (error) {
        logger_1.logger.error('Failed to record analytics event', { error, body: req.body });
        res.status(400).json({
            success: false,
            error: error instanceof Error ? error.message : 'Invalid request data'
        });
    }
};
exports.recordEvent = recordEvent;
/**
 * Get analytics events with filtering and pagination
 */
const getAnalytics = async (req, res) => {
    try {
        const userId = req.user?.id;
        if (!userId) {
            return res.status(401).json({ success: false, error: 'Unauthorized' });
        }
        const query = analytics_1.analyticsQuerySchema.parse(req.query);
        const result = await analyticsService.getEvents(userId, query);
        res.json({
            success: true,
            data: result,
        });
    }
    catch (error) {
        logger_1.logger.error('Failed to get analytics', { error, query: req.query });
        res.status(400).json({
            success: false,
            error: error instanceof Error ? error.message : 'Invalid query parameters'
        });
    }
};
exports.getAnalytics = getAnalytics;
/**
 * Get comprehensive progress metrics
 */
const getProgressMetrics = async (req, res) => {
    try {
        const userId = req.user?.id;
        if (!userId) {
            return res.status(401).json({ success: false, error: 'Unauthorized' });
        }
        const params = analytics_1.progressMetricsSchema.parse(req.query);
        const metrics = await analyticsService.getProgressMetrics(userId, params);
        res.json({
            success: true,
            data: metrics,
        });
    }
    catch (error) {
        logger_1.logger.error('Failed to get progress metrics', { error, query: req.query });
        res.status(400).json({
            success: false,
            error: error instanceof Error ? error.message : 'Invalid query parameters'
        });
    }
};
exports.getProgressMetrics = getProgressMetrics;
/**
 * Get analytics insights and recommendations
 */
const getInsights = async (req, res) => {
    try {
        const userId = req.user?.id;
        if (!userId) {
            return res.status(401).json({ success: false, error: 'Unauthorized' });
        }
        const insights = await analyticsService.generateInsights(userId);
        res.json({
            success: true,
            data: insights,
        });
    }
    catch (error) {
        logger_1.logger.error('Failed to get analytics insights', { error });
        res.status(500).json({
            success: false,
            error: 'Failed to generate insights'
        });
    }
};
exports.getInsights = getInsights;
/**
 * Export analytics data
 */
const exportAnalytics = async (req, res) => {
    try {
        const userId = req.user?.id;
        if (!userId) {
            return res.status(401).json({ success: false, error: 'Unauthorized' });
        }
        const params = analytics_1.exportFormatSchema.parse(req.query);
        const data = await analyticsService.exportData(userId, params);
        if (params.format === 'csv') {
            res.setHeader('Content-Type', 'text/csv');
            res.setHeader('Content-Disposition', `attachment; filename="analytics-${new Date().toISOString().split('T')[0]}.csv"`);
            res.send(data);
        }
        else {
            res.setHeader('Content-Type', 'application/json');
            res.setHeader('Content-Disposition', `attachment; filename="analytics-${new Date().toISOString().split('T')[0]}.json"`);
            res.json(data);
        }
    }
    catch (error) {
        logger_1.logger.error('Failed to export analytics', { error, query: req.query });
        res.status(400).json({
            success: false,
            error: error instanceof Error ? error.message : 'Invalid export parameters'
        });
    }
};
exports.exportAnalytics = exportAnalytics;
/**
 * Get dashboard summary data
 */
const getDashboardSummary = async (req, res) => {
    try {
        const userId = req.user?.id;
        if (!userId) {
            return res.status(401).json({ success: false, error: 'Unauthorized' });
        }
        // Get metrics for the last 30 days
        const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
        const metrics = await analyticsService.getProgressMetrics(userId, {
            startDate: thirtyDaysAgo.toISOString(),
            endDate: new Date().toISOString(),
            granularity: 'day',
        });
        // Get recent activity (last 7 days)
        const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
        const recentActivity = await analyticsService.getEvents(userId, {
            startDate: sevenDaysAgo.toISOString(),
            eventTypes: ['study_session_end', 'quiz_completed', 'topic_mastered'],
            limit: 10,
            offset: 0,
        });
        const summary = {
            totalStudyTime: metrics.totalStudyTime,
            studyStreak: metrics.studyStreak,
            topicsStudied: metrics.topicsStudied,
            topicsMastered: metrics.topicsMastered,
            quizzesCompleted: metrics.quizzesCompleted,
            averageQuizScore: metrics.averageQuizScore,
            studyGoalProgress: metrics.studyGoalProgress,
            weeklyProgress: metrics.weeklyProgress.slice(-7), // Last 7 days
            recentActivity: recentActivity.events,
            studyPatterns: metrics.studyPatterns,
        };
        res.json({
            success: true,
            data: summary,
        });
    }
    catch (error) {
        logger_1.logger.error('Failed to get dashboard summary', { error });
        res.status(500).json({
            success: false,
            error: 'Failed to get dashboard summary'
        });
    }
};
exports.getDashboardSummary = getDashboardSummary;
/**
 * Record bulk analytics events (for batch processing)
 */
const recordBulkEvents = async (req, res) => {
    try {
        const userId = req.user?.id;
        if (!userId) {
            return res.status(401).json({ success: false, error: 'Unauthorized' });
        }
        const { events } = req.body;
        if (!Array.isArray(events)) {
            return res.status(400).json({ success: false, error: 'Events must be an array' });
        }
        // Validate each event
        const validatedEvents = events.map(event => analytics_1.analyticsEventSchema.parse(event));
        // Record all events
        await Promise.all(validatedEvents.map(event => analyticsService.recordEvent(userId, event)));
        res.json({
            success: true,
            recorded: validatedEvents.length
        });
    }
    catch (error) {
        logger_1.logger.error('Failed to record bulk analytics events', { error, body: req.body });
        res.status(400).json({
            success: false,
            error: error instanceof Error ? error.message : 'Invalid request data'
        });
    }
};
exports.recordBulkEvents = recordBulkEvents;
//# sourceMappingURL=analyticsController.js.map