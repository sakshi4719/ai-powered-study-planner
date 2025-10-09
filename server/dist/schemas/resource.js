"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ResourceExportSchema = exports.BulkImportResourceSchema = exports.ResourceQuerySchema = exports.UpdateResourceSchema = exports.CreateResourceSchema = exports.ResourceTypeSchema = void 0;
const zod_1 = require("zod");
exports.ResourceTypeSchema = zod_1.z.enum([
    'video',
    'article',
    'pdf',
    'exercise',
    'book',
    'website',
    'document',
    'image'
]);
exports.CreateResourceSchema = zod_1.z.object({
    title: zod_1.z.string().min(1, 'Title is required').max(255, 'Title too long'),
    description: zod_1.z.string().optional(),
    type: exports.ResourceTypeSchema,
    url: zod_1.z.string().url().optional(),
    content: zod_1.z.string().optional(),
    tags: zod_1.z.array(zod_1.z.string()).default([]),
    topicIds: zod_1.z.array(zod_1.z.string()).default([]),
    metadata: zod_1.z.record(zod_1.z.any()).default({}),
    isPublic: zod_1.z.boolean().default(false)
});
exports.UpdateResourceSchema = exports.CreateResourceSchema.partial();
exports.ResourceQuerySchema = zod_1.z.object({
    search: zod_1.z.string().optional(),
    type: exports.ResourceTypeSchema.optional(),
    tags: zod_1.z.array(zod_1.z.string()).optional(),
    topicIds: zod_1.z.array(zod_1.z.string()).optional(),
    isPublic: zod_1.z.boolean().optional(),
    page: zod_1.z.coerce.number().min(1).default(1),
    limit: zod_1.z.coerce.number().min(1).max(100).default(20),
    sortBy: zod_1.z.enum(['title', 'createdAt', 'updatedAt', 'type']).default('createdAt'),
    sortOrder: zod_1.z.enum(['asc', 'desc']).default('desc')
});
exports.BulkImportResourceSchema = zod_1.z.object({
    resources: zod_1.z.array(exports.CreateResourceSchema),
    skipDuplicates: zod_1.z.boolean().default(true)
});
exports.ResourceExportSchema = zod_1.z.object({
    format: zod_1.z.enum(['json', 'csv']).default('json'),
    includeContent: zod_1.z.boolean().default(false),
    topicIds: zod_1.z.array(zod_1.z.string()).optional(),
    tags: zod_1.z.array(zod_1.z.string()).optional()
});
//# sourceMappingURL=resource.js.map