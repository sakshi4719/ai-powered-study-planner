"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.topicIdSchema = exports.topicNotesSchema = exports.topicQuerySchema = exports.updateTopicSchema = exports.createTopicSchema = exports.topicResourceSchema = void 0;
const zod_1 = require("zod");
// Topic resource schema
exports.topicResourceSchema = zod_1.z.object({
    id: zod_1.z.string().optional(),
    title: zod_1.z.string().min(1, 'Resource title is required').max(255),
    type: zod_1.z.enum(['video', 'article', 'pdf', 'exercise']),
    url: zod_1.z.string().url().optional(),
    description: zod_1.z.string().max(1000),
    tags: zod_1.z.array(zod_1.z.string()).default([])
});
// Create topic schema
exports.createTopicSchema = zod_1.z.object({
    title: zod_1.z.string()
        .min(1, 'Title is required')
        .max(255, 'Title must be less than 255 characters')
        .trim(),
    description: zod_1.z.string()
        .max(2000, 'Description must be less than 2000 characters')
        .optional(),
    subtopics: zod_1.z.array(zod_1.z.string()).default([]),
    confidence: zod_1.z.number()
        .min(0, 'Confidence must be between 0 and 1')
        .max(1, 'Confidence must be between 0 and 1'),
    estimatedMinutes: zod_1.z.number()
        .int('Estimated minutes must be an integer')
        .min(0, 'Estimated minutes must be positive')
        .default(0),
    masteryLevel: zod_1.z.number()
        .min(0, 'Mastery level must be between 0 and 1')
        .max(1, 'Mastery level must be between 0 and 1')
        .default(0),
    prerequisites: zod_1.z.array(zod_1.z.string()).default([]),
    resources: zod_1.z.array(exports.topicResourceSchema).default([])
});
// Update topic schema
exports.updateTopicSchema = exports.createTopicSchema.partial();
// Topic query parameters schema
exports.topicQuerySchema = zod_1.z.object({
    page: zod_1.z.string().transform(Number).pipe(zod_1.z.number().int().min(1)).default('1'),
    limit: zod_1.z.string().transform(Number).pipe(zod_1.z.number().int().min(1).max(100)).default('20'),
    search: zod_1.z.string().optional(),
    sortBy: zod_1.z.enum(['title', 'confidence', 'masteryLevel', 'estimatedMinutes', 'createdAt', 'updatedAt']).default('createdAt'),
    sortOrder: zod_1.z.enum(['asc', 'desc']).default('desc'),
    minConfidence: zod_1.z.string().transform(Number).pipe(zod_1.z.number().min(0).max(1)).optional(),
    maxConfidence: zod_1.z.string().transform(Number).pipe(zod_1.z.number().min(0).max(1)).optional(),
    minMastery: zod_1.z.string().transform(Number).pipe(zod_1.z.number().min(0).max(1)).optional(),
    maxMastery: zod_1.z.string().transform(Number).pipe(zod_1.z.number().min(0).max(1)).optional(),
    hasPrerequisites: zod_1.z.string().transform(val => val === 'true').optional(),
    tags: zod_1.z.string().transform(val => val.split(',')).optional()
});
// Topic notes schema
exports.topicNotesSchema = zod_1.z.object({
    notes: zod_1.z.string()
        .max(5000, 'Notes must be less than 5000 characters')
        .optional()
});
// Topic ID parameter schema
exports.topicIdSchema = zod_1.z.object({
    topicId: zod_1.z.string().cuid('Invalid topic ID format')
});
//# sourceMappingURL=topic.js.map