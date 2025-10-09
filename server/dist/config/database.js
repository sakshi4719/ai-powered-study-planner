"use strict";
/**
 * Database configuration and optimization settings
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.batchOperations = exports.cleanupUtilities = exports.checkDatabaseHealth = exports.monitorQueryPerformance = exports.indexRecommendations = exports.queryOptimizations = exports.connectionPoolConfig = exports.createPrismaClient = void 0;
const client_1 = require("@prisma/client");
const logger_1 = require("@/utils/logger");
/**
 * Prisma client configuration with performance optimizations
 */
const createPrismaClient = () => {
    const prisma = new client_1.PrismaClient({
        log: [
            {
                emit: 'event',
                level: 'query',
            },
            {
                emit: 'event',
                level: 'error',
            },
            {
                emit: 'event',
                level: 'warn',
            },
        ],
        datasources: {
            db: {
                url: process.env.DATABASE_URL,
            },
        },
    });
    // Log slow queries in development
    if (process.env.NODE_ENV === 'development') {
        prisma.$on('query', (e) => {
            if (e.duration > 100) { // Log queries taking more than 100ms
                logger_1.logger.warn('Slow query detected', {
                    query: e.query,
                    params: e.params,
                    duration: `${e.duration}ms`,
                });
            }
        });
    }
    // Log errors
    prisma.$on('error', (e) => {
        logger_1.logger.error('Database error', {
            message: e.message,
            target: e.target,
        });
    });
    // Log warnings
    prisma.$on('warn', (e) => {
        logger_1.logger.warn('Database warning', {
            message: e.message,
            target: e.target,
        });
    });
    return prisma;
};
exports.createPrismaClient = createPrismaClient;
/**
 * Database connection pool configuration
 */
exports.connectionPoolConfig = {
    // Maximum number of connections in the pool
    maxConnections: parseInt(process.env.DB_MAX_CONNECTIONS || '10'),
    // Minimum number of connections in the pool
    minConnections: parseInt(process.env.DB_MIN_CONNECTIONS || '2'),
    // Maximum time a connection can be idle before being closed
    idleTimeout: parseInt(process.env.DB_IDLE_TIMEOUT || '30000'), // 30 seconds
    // Maximum time to wait for a connection from the pool
    acquireTimeout: parseInt(process.env.DB_ACQUIRE_TIMEOUT || '10000'), // 10 seconds
    // Maximum lifetime of a connection
    maxLifetime: parseInt(process.env.DB_MAX_LIFETIME || '1800000'), // 30 minutes
};
/**
 * Query optimization utilities
 */
exports.queryOptimizations = {
    // Common select fields to reduce data transfer
    userSelect: {
        id: true,
        name: true,
        email: true,
        emailVerified: true,
        preferences: true,
        createdAt: true,
        updatedAt: true,
        // Exclude sensitive fields like passwordHash
    },
    fileSelect: {
        id: true,
        filename: true,
        originalName: true,
        mimeType: true,
        size: true,
        status: true,
        metadata: true,
        createdAt: true,
        processedAt: true,
        // Exclude s3Key and extractedText for security
    },
    topicSelect: {
        id: true,
        title: true,
        description: true,
        subtopics: true,
        confidence: true,
        estimatedMinutes: true,
        masteryLevel: true,
        prerequisites: true,
        resources: true,
        userNotes: true,
        createdAt: true,
        updatedAt: true,
    },
    // Pagination defaults
    defaultPageSize: 20,
    maxPageSize: 100,
    // Common includes for related data
    topicWithRelations: {
        include: {
            user: {
                select: {
                    id: true,
                    name: true,
                },
            },
        },
    },
    studyPlanWithRelations: {
        include: {
            user: {
                select: {
                    id: true,
                    name: true,
                },
            },
        },
    },
};
/**
 * Database indexing recommendations
 * These should be applied as database migrations
 */
exports.indexRecommendations = [
    // User table indexes
    'CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);',
    'CREATE INDEX IF NOT EXISTS idx_users_email_verified ON users(email_verified);',
    'CREATE INDEX IF NOT EXISTS idx_users_created_at ON users(created_at);',
    // File table indexes
    'CREATE INDEX IF NOT EXISTS idx_files_user_id ON files(user_id);',
    'CREATE INDEX IF NOT EXISTS idx_files_status ON files(status);',
    'CREATE INDEX IF NOT EXISTS idx_files_mime_type ON files(mime_type);',
    'CREATE INDEX IF NOT EXISTS idx_files_created_at ON files(created_at);',
    'CREATE INDEX IF NOT EXISTS idx_files_user_status ON files(user_id, status);',
    // Topic table indexes
    'CREATE INDEX IF NOT EXISTS idx_topics_user_id ON topics(user_id);',
    'CREATE INDEX IF NOT EXISTS idx_topics_confidence ON topics(confidence);',
    'CREATE INDEX IF NOT EXISTS idx_topics_mastery_level ON topics(mastery_level);',
    'CREATE INDEX IF NOT EXISTS idx_topics_created_at ON topics(created_at);',
    'CREATE INDEX IF NOT EXISTS idx_topics_user_confidence ON topics(user_id, confidence);',
    'CREATE INDEX IF NOT EXISTS idx_topics_title_gin ON topics USING gin(to_tsvector(\'english\', title));',
    'CREATE INDEX IF NOT EXISTS idx_topics_description_gin ON topics USING gin(to_tsvector(\'english\', description));',
    // Study plan table indexes
    'CREATE INDEX IF NOT EXISTS idx_study_plans_user_id ON study_plans(user_id);',
    'CREATE INDEX IF NOT EXISTS idx_study_plans_exam_date ON study_plans(exam_date);',
    'CREATE INDEX IF NOT EXISTS idx_study_plans_created_at ON study_plans(created_at);',
    // Analytics events table indexes
    'CREATE INDEX IF NOT EXISTS idx_analytics_events_user_id ON analytics_events(user_id);',
    'CREATE INDEX IF NOT EXISTS idx_analytics_events_event_type ON analytics_events(event_type);',
    'CREATE INDEX IF NOT EXISTS idx_analytics_events_created_at ON analytics_events(created_at);',
    'CREATE INDEX IF NOT EXISTS idx_analytics_events_user_type ON analytics_events(user_id, event_type);',
    'CREATE INDEX IF NOT EXISTS idx_analytics_events_user_date ON analytics_events(user_id, created_at);',
    // Composite indexes for common query patterns
    'CREATE INDEX IF NOT EXISTS idx_files_user_status_created ON files(user_id, status, created_at);',
    'CREATE INDEX IF NOT EXISTS idx_topics_user_mastery_created ON topics(user_id, mastery_level, created_at);',
];
/**
 * Query performance monitoring
 */
const monitorQueryPerformance = (queryName, startTime) => {
    const endTime = Date.now();
    const duration = endTime - startTime;
    if (duration > 1000) { // Log queries taking more than 1 second
        logger_1.logger.warn('Slow database query', {
            queryName,
            duration: `${duration}ms`,
            timestamp: new Date().toISOString(),
        });
    }
    // In production, you might want to send this to a monitoring service
    if (process.env.NODE_ENV === 'production' && duration > 500) {
        // Send to monitoring service
        // Analytics.track('slow_query', { queryName, duration });
    }
    return duration;
};
exports.monitorQueryPerformance = monitorQueryPerformance;
/**
 * Connection health check
 */
const checkDatabaseHealth = async (prisma) => {
    try {
        const startTime = Date.now();
        await prisma.$queryRaw `SELECT 1`;
        const responseTime = Date.now() - startTime;
        return {
            status: 'healthy',
            responseTime,
            timestamp: new Date().toISOString(),
        };
    }
    catch (error) {
        logger_1.logger.error('Database health check failed', error);
        return {
            status: 'unhealthy',
            error: error instanceof Error ? error.message : 'Unknown error',
            timestamp: new Date().toISOString(),
        };
    }
};
exports.checkDatabaseHealth = checkDatabaseHealth;
/**
 * Database cleanup utilities
 */
exports.cleanupUtilities = {
    // Clean up old analytics events (older than 90 days)
    cleanupOldAnalytics: async (prisma) => {
        const cutoffDate = new Date();
        cutoffDate.setDate(cutoffDate.getDate() - 90);
        const result = await prisma.analyticsEvent.deleteMany({
            where: {
                createdAt: {
                    lt: cutoffDate,
                },
            },
        });
        logger_1.logger.info('Cleaned up old analytics events', {
            deletedCount: result.count,
            cutoffDate: cutoffDate.toISOString(),
        });
        return result.count;
    },
    // Clean up orphaned files (files without associated records)
    cleanupOrphanedFiles: async (prisma) => {
        // This would require custom logic based on your file association patterns
        logger_1.logger.info('Orphaned file cleanup would be implemented here');
    },
    // Vacuum and analyze database (PostgreSQL specific)
    optimizeDatabase: async (prisma) => {
        try {
            await prisma.$executeRaw `VACUUM ANALYZE;`;
            logger_1.logger.info('Database optimization completed');
        }
        catch (error) {
            logger_1.logger.error('Database optimization failed', error);
        }
    },
};
/**
 * Batch operation utilities for better performance
 */
exports.batchOperations = {
    // Batch insert with transaction
    batchInsert: async (prisma, model, data, batchSize = 100) => {
        const results = [];
        for (let i = 0; i < data.length; i += batchSize) {
            const batch = data.slice(i, i + batchSize);
            const result = await prisma.$transaction(batch.map(item => model.create({ data: item })));
            results.push(...result);
        }
        return results;
    },
    // Batch update with transaction
    batchUpdate: async (prisma, operations) => {
        return prisma.$transaction(operations.map(op => op.model.update({
            where: op.where,
            data: op.data,
        })));
    },
};
//# sourceMappingURL=database.js.map