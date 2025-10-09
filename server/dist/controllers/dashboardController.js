"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getDashboardSummary = exports.getQuickActions = exports.markNotificationsRead = exports.createNotification = exports.getNotifications = exports.getActivity = exports.getDashboard = void 0;
const client_1 = require("@prisma/client");
const dashboardService_1 = require("../services/dashboardService");
const dashboard_1 = require("../schemas/dashboard");
const logger_1 = require("../utils/logger");
const prisma = new client_1.PrismaClient();
const dashboardService = new dashboardService_1.DashboardService(prisma);
/**
 * Get comprehensive dashboard data
 */
const getDashboard = async (req, res) => {
    try {
        const userId = req.user?.id;
        if (!userId) {
            return res.status(401).json({ success: false, error: 'Unauthorized' });
        }
        const query = dashboard_1.dashboardQuerySchema.parse(req.query);
        const dashboardData = await dashboardService.getDashboardData(userId, query);
        res.json({
            success: true,
            data: dashboardData,
        });
    }
    catch (error) {
        logger_1.logger.error('Failed to get dashboard data', { error, query: req.query });
        res.status(400).json({
            success: false,
            error: error instanceof Error ? error.message : 'Invalid query parameters'
        });
    }
};
exports.getDashboard = getDashboard;
/**
 * Get recent activity feed
 */
const getActivity = async (req, res) => {
    try {
        const userId = req.user?.id;
        if (!userId) {
            return res.status(401).json({ success: false, error: 'Unauthorized' });
        }
        const limit = parseInt(req.query.limit) || 20;
        const activity = await dashboardService.getRecentActivity(userId, limit);
        res.json({
            success: true,
            data: activity,
        });
    }
    catch (error) {
        logger_1.logger.error('Failed to get activity feed', { error, query: req.query });
        res.status(500).json({
            success: false,
            error: 'Failed to get activity feed'
        });
    }
};
exports.getActivity = getActivity;
/**
 * Get user notifications
 */
const getNotifications = async (req, res) => {
    try {
        const userId = req.user?.id;
        if (!userId) {
            return res.status(401).json({ success: false, error: 'Unauthorized' });
        }
        const limit = parseInt(req.query.limit) || 10;
        const includeRead = req.query.includeRead === 'true';
        let notifications = await dashboardService.getNotifications(userId, limit * 2);
        if (!includeRead) {
            notifications = notifications.filter(n => !n.read);
        }
        notifications = notifications.slice(0, limit);
        res.json({
            success: true,
            data: notifications,
        });
    }
    catch (error) {
        logger_1.logger.error('Failed to get notifications', { error, query: req.query });
        res.status(500).json({
            success: false,
            error: 'Failed to get notifications'
        });
    }
};
exports.getNotifications = getNotifications;
/**
 * Create a new notification
 */
const createNotification = async (req, res) => {
    try {
        const userId = req.user?.id;
        if (!userId) {
            return res.status(401).json({ success: false, error: 'Unauthorized' });
        }
        const validatedData = dashboard_1.createNotificationSchema.parse(req.body);
        const notification = await dashboardService.createNotification(userId, validatedData);
        res.status(201).json({
            success: true,
            data: notification,
        });
    }
    catch (error) {
        logger_1.logger.error('Failed to create notification', { error, body: req.body });
        res.status(400).json({
            success: false,
            error: error instanceof Error ? error.message : 'Invalid request data'
        });
    }
};
exports.createNotification = createNotification;
/**
 * Mark notifications as read
 */
const markNotificationsRead = async (req, res) => {
    try {
        const userId = req.user?.id;
        if (!userId) {
            return res.status(401).json({ success: false, error: 'Unauthorized' });
        }
        const { notificationIds } = dashboard_1.markNotificationReadSchema.parse(req.body);
        const updatedCount = await dashboardService.markNotificationsRead(userId, notificationIds);
        res.json({
            success: true,
            data: { updatedCount },
        });
    }
    catch (error) {
        logger_1.logger.error('Failed to mark notifications as read', { error, body: req.body });
        res.status(400).json({
            success: false,
            error: error instanceof Error ? error.message : 'Invalid request data'
        });
    }
};
exports.markNotificationsRead = markNotificationsRead;
/**
 * Get quick actions for the user
 */
const getQuickActions = async (req, res) => {
    try {
        const userId = req.user?.id;
        if (!userId) {
            return res.status(401).json({ success: false, error: 'Unauthorized' });
        }
        const quickActions = await dashboardService.getQuickActions(userId);
        res.json({
            success: true,
            data: quickActions,
        });
    }
    catch (error) {
        logger_1.logger.error('Failed to get quick actions', { error });
        res.status(500).json({
            success: false,
            error: 'Failed to get quick actions'
        });
    }
};
exports.getQuickActions = getQuickActions;
/**
 * Get dashboard summary (lightweight version)
 */
const getDashboardSummary = async (req, res) => {
    try {
        const userId = req.user?.id;
        if (!userId) {
            return res.status(401).json({ success: false, error: 'Unauthorized' });
        }
        // Get basic dashboard data with minimal activity and notifications
        const query = dashboard_1.dashboardQuerySchema.parse({
            period: req.query.period || '7d',
            includeActivity: false,
            includeNotifications: true,
        });
        const dashboardData = await dashboardService.getDashboardData(userId, query);
        // Return only summary and quick actions for lightweight requests
        res.json({
            success: true,
            data: {
                summary: dashboardData.summary,
                quickActions: dashboardData.quickActions,
                unreadNotifications: dashboardData.notifications.filter(n => !n.read).length,
                insights: dashboardData.insights,
            },
        });
    }
    catch (error) {
        logger_1.logger.error('Failed to get dashboard summary', { error, query: req.query });
        res.status(500).json({
            success: false,
            error: 'Failed to get dashboard summary'
        });
    }
};
exports.getDashboardSummary = getDashboardSummary;
//# sourceMappingURL=dashboardController.js.map