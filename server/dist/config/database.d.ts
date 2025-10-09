/**
 * Database configuration and optimization settings
 */
import { PrismaClient } from '@prisma/client';
/**
 * Prisma client configuration with performance optimizations
 */
export declare const createPrismaClient: () => PrismaClient<{
    log: ({
        emit: "event";
        level: "query";
    } | {
        emit: "event";
        level: "error";
    } | {
        emit: "event";
        level: "warn";
    })[];
    datasources: {
        db: {
            url: string | undefined;
        };
    };
}, "error" | "query" | "warn", import("@prisma/client/runtime/library").DefaultArgs>;
/**
 * Database connection pool configuration
 */
export declare const connectionPoolConfig: {
    maxConnections: number;
    minConnections: number;
    idleTimeout: number;
    acquireTimeout: number;
    maxLifetime: number;
};
/**
 * Query optimization utilities
 */
export declare const queryOptimizations: {
    userSelect: {
        id: boolean;
        name: boolean;
        email: boolean;
        emailVerified: boolean;
        preferences: boolean;
        createdAt: boolean;
        updatedAt: boolean;
    };
    fileSelect: {
        id: boolean;
        filename: boolean;
        originalName: boolean;
        mimeType: boolean;
        size: boolean;
        status: boolean;
        metadata: boolean;
        createdAt: boolean;
        processedAt: boolean;
    };
    topicSelect: {
        id: boolean;
        title: boolean;
        description: boolean;
        subtopics: boolean;
        confidence: boolean;
        estimatedMinutes: boolean;
        masteryLevel: boolean;
        prerequisites: boolean;
        resources: boolean;
        userNotes: boolean;
        createdAt: boolean;
        updatedAt: boolean;
    };
    defaultPageSize: number;
    maxPageSize: number;
    topicWithRelations: {
        include: {
            user: {
                select: {
                    id: boolean;
                    name: boolean;
                };
            };
        };
    };
    studyPlanWithRelations: {
        include: {
            user: {
                select: {
                    id: boolean;
                    name: boolean;
                };
            };
        };
    };
};
/**
 * Database indexing recommendations
 * These should be applied as database migrations
 */
export declare const indexRecommendations: string[];
/**
 * Query performance monitoring
 */
export declare const monitorQueryPerformance: (queryName: string, startTime: number) => number;
/**
 * Connection health check
 */
export declare const checkDatabaseHealth: (prisma: PrismaClient) => Promise<{
    status: string;
    responseTime: number;
    timestamp: string;
    error?: undefined;
} | {
    status: string;
    error: string;
    timestamp: string;
    responseTime?: undefined;
}>;
/**
 * Database cleanup utilities
 */
export declare const cleanupUtilities: {
    cleanupOldAnalytics: (prisma: PrismaClient) => Promise<number>;
    cleanupOrphanedFiles: (prisma: PrismaClient) => Promise<void>;
    optimizeDatabase: (prisma: PrismaClient) => Promise<void>;
};
/**
 * Batch operation utilities for better performance
 */
export declare const batchOperations: {
    batchInsert: <T>(prisma: PrismaClient, model: any, data: T[], batchSize?: number) => Promise<any[]>;
    batchUpdate: (prisma: PrismaClient, operations: Array<{
        model: any;
        where: any;
        data: any;
    }>) => Promise<any[]>;
};
//# sourceMappingURL=database.d.ts.map