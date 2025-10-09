"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getMetricsSchema = exports.getJobsSchema = exports.loadMockDataSchema = void 0;
const zod_1 = require("zod");
exports.loadMockDataSchema = zod_1.z.object({
    body: zod_1.z.object({
        dataType: zod_1.z.enum(['all', 'topics', 'files', 'quizzes', 'analytics']).default('all'),
        userId: zod_1.z.string().uuid('Invalid user ID format'),
    }),
});
exports.getJobsSchema = zod_1.z.object({
    query: zod_1.z.object({
        limit: zod_1.z.string().regex(/^\d+$/).transform(Number).default('50'),
        status: zod_1.z.enum(['all', 'waiting', 'active', 'completed', 'failed']).optional(),
    }),
});
exports.getMetricsSchema = zod_1.z.object({
    query: zod_1.z.object({
        timeRange: zod_1.z.enum(['1h', '24h', '7d', '30d']).default('24h'),
    }),
});
//# sourceMappingURL=admin.js.map