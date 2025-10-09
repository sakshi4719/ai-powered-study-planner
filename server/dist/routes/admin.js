"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const adminController_1 = require("@/controllers/adminController");
const validateRequest_1 = require("@/middleware/validateRequest");
const auth_1 = require("@/middleware/auth");
const admin_1 = require("@/schemas/admin");
const importDataVisualization_1 = require("../scripts/importDataVisualization");
const router = (0, express_1.Router)();
// Apply authentication middleware to all admin routes
router.use(auth_1.authenticateToken);
/**
 * Get comprehensive system health status
 * GET /api/admin/health
 */
router.get('/health', adminController_1.adminController.getSystemHealth);
/**
 * Get job queue monitoring information
 * GET /api/admin/jobs
 */
router.get('/jobs', (0, validateRequest_1.validateRequest)(admin_1.getJobsSchema), adminController_1.adminController.getJobQueueStatus);
/**
 * Load mock data for development
 * POST /api/admin/mock/load
 */
router.post('/mock/load', (0, validateRequest_1.validateRequest)(admin_1.loadMockDataSchema), adminController_1.adminController.loadMockData);
/**
 * Get system metrics and performance data
 * GET /api/admin/metrics
 */
router.get('/metrics', (0, validateRequest_1.validateRequest)(admin_1.getMetricsSchema), adminController_1.adminController.getSystemMetrics);
/**
 * Import Data Visualization curriculum
 * POST /api/admin/import-data-visualization
 */
router.post('/import-data-visualization', async (req, res) => {
    try {
        await (0, importDataVisualization_1.importDataVisualization)();
        res.status(201).json({
            success: true,
            message: 'Data Visualization curriculum imported successfully'
        });
    }
    catch (error) {
        console.error('Import error:', error);
        res.status(500).json({
            success: false,
            error: {
                code: 'IMPORT_FAILED',
                message: error instanceof Error ? error.message : 'Unknown error',
                timestamp: new Date().toISOString()
            }
        });
    }
});
exports.default = router;
//# sourceMappingURL=admin.js.map