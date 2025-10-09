"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const auth_1 = require("../middleware/auth");
const analyticsController_1 = require("../controllers/analyticsController");
const router = (0, express_1.Router)();
// All analytics routes require authentication
router.use(auth_1.authenticateToken);
// Record single analytics event
router.post('/events', analyticsController_1.recordEvent);
// Record multiple analytics events
router.post('/events/bulk', analyticsController_1.recordBulkEvents);
// Get analytics events with filtering
router.get('/', analyticsController_1.getAnalytics);
// Get progress metrics
router.get('/metrics', analyticsController_1.getProgressMetrics);
// Get analytics insights and recommendations
router.get('/insights', analyticsController_1.getInsights);
// Get dashboard summary
router.get('/dashboard', analyticsController_1.getDashboardSummary);
// Export analytics data
router.get('/export', analyticsController_1.exportAnalytics);
exports.default = router;
//# sourceMappingURL=analytics.js.map