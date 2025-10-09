"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createError = exports.errorHandler = void 0;
const logger_1 = require("@/utils/logger");
const env_1 = require("@/config/env");
const errorHandler = (error, req, res, next) => {
    const requestId = req.headers['x-request-id'] || 'unknown';
    // Log error with context
    logger_1.logger.error('API Error:', {
        error: error.message,
        stack: error.stack,
        statusCode: error.statusCode,
        code: error.code,
        requestId,
        method: req.method,
        url: req.url,
        userAgent: req.headers['user-agent'],
    });
    // Determine status code
    const statusCode = error.statusCode || 500;
    // Determine error code
    const errorCode = error.code || 'INTERNAL_SERVER_ERROR';
    // Prepare error response
    const errorResponse = {
        success: false,
        error: {
            code: errorCode,
            message: env_1.env.NODE_ENV === 'production' && statusCode === 500
                ? 'Internal server error'
                : error.message,
            timestamp: new Date().toISOString(),
            requestId,
            ...(error.details && { details: error.details }),
            ...(env_1.env.NODE_ENV === 'development' && statusCode === 500 && { stack: error.stack }),
        },
    };
    res.status(statusCode).json(errorResponse);
};
exports.errorHandler = errorHandler;
const createError = (message, statusCode = 500, code, details) => {
    const error = new Error(message);
    error.statusCode = statusCode;
    error.code = code;
    error.details = details;
    return error;
};
exports.createError = createError;
//# sourceMappingURL=errorHandler.js.map