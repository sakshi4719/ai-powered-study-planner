"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getTopics = getTopics;
exports.getTopicById = getTopicById;
exports.createTopic = createTopic;
exports.updateTopic = updateTopic;
exports.deleteTopic = deleteTopic;
exports.updateTopicNotes = updateTopicNotes;
exports.getTopicRelationships = getTopicRelationships;
exports.getTopicStats = getTopicStats;
const topicService_1 = require("../services/topicService");
const topic_1 = require("../schemas/topic");
const zod_1 = require("zod");
const topicService = new topicService_1.TopicService();
/**
 * Handle validation errors
 */
function handleValidationError(error, res) {
    const errors = error.errors.map(err => ({
        field: err.path.join('.'),
        message: err.message
    }));
    return res.status(400).json({
        success: false,
        error: {
            code: 'VALIDATION_ERROR',
            message: 'Invalid input data',
            details: errors,
            timestamp: new Date().toISOString(),
            requestId: res.locals.requestId || 'unknown'
        }
    });
}
/**
 * Handle service errors
 */
function handleServiceError(error, res) {
    const statusCode = error.message.includes('not found') ? 404 :
        error.message.includes('already exists') ? 409 :
            error.message.includes('Invalid') ? 400 :
                500;
    const errorCode = error.message.includes('not found') ? 'TOPIC_NOT_FOUND' :
        error.message.includes('already exists') ? 'TOPIC_EXISTS' :
            error.message.includes('Invalid') ? 'INVALID_DATA' :
                'INTERNAL_ERROR';
    return res.status(statusCode).json({
        success: false,
        error: {
            code: errorCode,
            message: error.message,
            timestamp: new Date().toISOString(),
            requestId: res.locals.requestId || 'unknown'
        }
    });
}
/**
 * Get topics with pagination and filtering
 */
async function getTopics(req, res) {
    try {
        if (!req.user) {
            return res.status(401).json({
                success: false,
                error: {
                    code: 'UNAUTHORIZED',
                    message: 'Authentication required',
                    timestamp: new Date().toISOString(),
                    requestId: res.locals.requestId || 'unknown'
                }
            });
        }
        const validatedQuery = topic_1.topicQuerySchema.parse(req.query);
        const result = await topicService.getTopics(req.user.userId, validatedQuery);
        res.json({
            success: true,
            data: result
        });
    }
    catch (error) {
        if (error instanceof zod_1.z.ZodError) {
            return handleValidationError(error, res);
        }
        return handleServiceError(error, res);
    }
}
/**
 * Get topic by ID
 */
async function getTopicById(req, res) {
    try {
        if (!req.user) {
            return res.status(401).json({
                success: false,
                error: {
                    code: 'UNAUTHORIZED',
                    message: 'Authentication required',
                    timestamp: new Date().toISOString(),
                    requestId: res.locals.requestId || 'unknown'
                }
            });
        }
        const validatedParams = topic_1.topicIdSchema.parse(req.params);
        const topic = await topicService.getTopicById(req.user.userId, validatedParams.topicId);
        res.json({
            success: true,
            data: { topic }
        });
    }
    catch (error) {
        if (error instanceof zod_1.z.ZodError) {
            return handleValidationError(error, res);
        }
        return handleServiceError(error, res);
    }
}
/**
 * Create a new topic
 */
async function createTopic(req, res) {
    try {
        if (!req.user) {
            return res.status(401).json({
                success: false,
                error: {
                    code: 'UNAUTHORIZED',
                    message: 'Authentication required',
                    timestamp: new Date().toISOString(),
                    requestId: res.locals.requestId || 'unknown'
                }
            });
        }
        const validatedData = topic_1.createTopicSchema.parse(req.body);
        const topic = await topicService.createTopic(req.user.userId, validatedData);
        res.status(201).json({
            success: true,
            data: { topic }
        });
    }
    catch (error) {
        if (error instanceof zod_1.z.ZodError) {
            return handleValidationError(error, res);
        }
        return handleServiceError(error, res);
    }
}
/**
 * Update topic
 */
async function updateTopic(req, res) {
    try {
        if (!req.user) {
            return res.status(401).json({
                success: false,
                error: {
                    code: 'UNAUTHORIZED',
                    message: 'Authentication required',
                    timestamp: new Date().toISOString(),
                    requestId: res.locals.requestId || 'unknown'
                }
            });
        }
        const validatedParams = topic_1.topicIdSchema.parse(req.params);
        const validatedData = topic_1.updateTopicSchema.parse(req.body);
        const topic = await topicService.updateTopic(req.user.userId, validatedParams.topicId, validatedData);
        res.json({
            success: true,
            data: { topic }
        });
    }
    catch (error) {
        if (error instanceof zod_1.z.ZodError) {
            return handleValidationError(error, res);
        }
        return handleServiceError(error, res);
    }
}
/**
 * Delete topic
 */
async function deleteTopic(req, res) {
    try {
        if (!req.user) {
            return res.status(401).json({
                success: false,
                error: {
                    code: 'UNAUTHORIZED',
                    message: 'Authentication required',
                    timestamp: new Date().toISOString(),
                    requestId: res.locals.requestId || 'unknown'
                }
            });
        }
        const validatedParams = topic_1.topicIdSchema.parse(req.params);
        await topicService.deleteTopic(req.user.userId, validatedParams.topicId);
        res.json({
            success: true,
            message: 'Topic deleted successfully'
        });
    }
    catch (error) {
        if (error instanceof zod_1.z.ZodError) {
            return handleValidationError(error, res);
        }
        return handleServiceError(error, res);
    }
}
/**
 * Update topic notes
 */
async function updateTopicNotes(req, res) {
    try {
        if (!req.user) {
            return res.status(401).json({
                success: false,
                error: {
                    code: 'UNAUTHORIZED',
                    message: 'Authentication required',
                    timestamp: new Date().toISOString(),
                    requestId: res.locals.requestId || 'unknown'
                }
            });
        }
        const validatedParams = topic_1.topicIdSchema.parse(req.params);
        const validatedData = topic_1.topicNotesSchema.parse(req.body);
        const topic = await topicService.updateTopicNotes(req.user.userId, validatedParams.topicId, validatedData);
        res.json({
            success: true,
            data: { topic }
        });
    }
    catch (error) {
        if (error instanceof zod_1.z.ZodError) {
            return handleValidationError(error, res);
        }
        return handleServiceError(error, res);
    }
}
/**
 * Get topic relationships
 */
async function getTopicRelationships(req, res) {
    try {
        if (!req.user) {
            return res.status(401).json({
                success: false,
                error: {
                    code: 'UNAUTHORIZED',
                    message: 'Authentication required',
                    timestamp: new Date().toISOString(),
                    requestId: res.locals.requestId || 'unknown'
                }
            });
        }
        const validatedParams = topic_1.topicIdSchema.parse(req.params);
        const relationships = await topicService.getTopicRelationships(req.user.userId, validatedParams.topicId);
        res.json({
            success: true,
            data: relationships
        });
    }
    catch (error) {
        if (error instanceof zod_1.z.ZodError) {
            return handleValidationError(error, res);
        }
        return handleServiceError(error, res);
    }
}
/**
 * Get topic statistics
 */
async function getTopicStats(req, res) {
    try {
        if (!req.user) {
            return res.status(401).json({
                success: false,
                error: {
                    code: 'UNAUTHORIZED',
                    message: 'Authentication required',
                    timestamp: new Date().toISOString(),
                    requestId: res.locals.requestId || 'unknown'
                }
            });
        }
        const stats = await topicService.getTopicStats(req.user.userId);
        res.json({
            success: true,
            data: { stats }
        });
    }
    catch (error) {
        return handleServiceError(error, res);
    }
}
//# sourceMappingURL=topicController.js.map