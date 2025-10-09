"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const auth_1 = require("../middleware/auth");
const dashboardController_1 = require("../controllers/dashboardController");
const router = (0, express_1.Router)();
// All dashboard routes require authentication
router.use(auth_1.authenticateToken);
// Get comprehensive dashboard data
router.get('/', dashboardController_1.getDashboard);
// Get lightweight dashboard summary
router.get('/summary', dashboardController_1.getDashboardSummary);
// Get recent activity feed
router.get('/activity', dashboardController_1.getActivity);
// Get user notifications
router.get('/notifications', dashboardController_1.getNotifications);
// Create a new notification
router.post('/notifications', dashboardController_1.createNotification);
// Mark notifications as read
router.patch('/notifications/read', dashboardController_1.markNotificationsRead);
// Get quick actions
router.get('/quick-actions', dashboardController_1.getQuickActions);
exports.default = router;
//# sourceMappingURL=dashboard.js.map