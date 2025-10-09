"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.healthRouter = void 0;
const express_1 = require("express");
const prisma_1 = require("@/utils/prisma");
const env_1 = require("@/config/env");
const router = (0, express_1.Router)();
exports.healthRouter = router;
router.get('/', async (req, res) => {
    const startTime = Date.now();
    let dbStatus = 'disconnected';
    let dbResponseTime;
    try {
        // Test database connection
        const dbStart = Date.now();
        await prisma_1.prisma.$queryRaw `SELECT 1`;
        dbResponseTime = Date.now() - dbStart;
        dbStatus = 'connected';
    }
    catch (error) {
        dbStatus = 'disconnected';
    }
    const healthStatus = {
        status: dbStatus === 'connected' ? 'healthy' : 'unhealthy',
        timestamp: new Date().toISOString(),
        uptime: process.uptime(),
        environment: env_1.env.NODE_ENV,
        version: process.env.npm_package_version || '1.0.0',
        services: {
            database: {
                status: dbStatus,
                responseTime: dbResponseTime,
            },
            mlApi: {
                status: env_1.env.ML_MOCK_MODE ? 'mock' : 'available',
                mockMode: env_1.env.ML_MOCK_MODE,
            },
        },
    };
    const statusCode = healthStatus.status === 'healthy' ? 200 : 503;
    res.status(statusCode).json(healthStatus);
});
//# sourceMappingURL=health.js.map