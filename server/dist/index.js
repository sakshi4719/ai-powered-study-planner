"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const app_1 = require("./app");
const env_1 = require("@/config/env");
const logger_1 = require("@/utils/logger");
const prisma_1 = require("./utils/prisma");
async function startServer() {
    try {
        // Test database connection
        await prisma_1.prisma.$connect();
        logger_1.logger.info('✅ Database connected successfully');
        // Start server
        app_1.app.listen(env_1.env.PORT, () => {
            logger_1.logger.info(`🚀 Server running on port ${env_1.env.PORT}`);
            logger_1.logger.info(`📝 Environment: ${env_1.env.NODE_ENV}`);
            logger_1.logger.info(`🔗 CORS origin: ${env_1.env.CORS_ORIGIN}`);
        });
    }
    catch (error) {
        logger_1.logger.error('❌ Failed to start server:', error);
        process.exit(1);
    }
}
// Graceful shutdown
process.on('SIGINT', async () => {
    logger_1.logger.info('🛑 Shutting down server...');
    await prisma_1.prisma.$disconnect();
    process.exit(0);
});
process.on('SIGTERM', async () => {
    logger_1.logger.info('🛑 Shutting down server...');
    await prisma_1.prisma.$disconnect();
    process.exit(0);
});
startServer();
//# sourceMappingURL=index.js.map