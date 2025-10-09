"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.validateRequest = exports.validateSearchQuery = exports.validateFileUpload = exports.sanitizeHTMLInput = exports.sanitizeInput = exports.sanitizeText = exports.sanitizeHTML = void 0;
const dompurify_1 = __importDefault(require("dompurify"));
const jsdom_1 = require("jsdom");
const logger_1 = require("@/utils/logger");
// Create a DOMPurify instance for server-side use
const window = new jsdom_1.JSDOM('').window;
const purify = (0, dompurify_1.default)(window);
/**
 * Sanitize HTML content to prevent XSS attacks
 */
const sanitizeHTML = (input) => {
    if (typeof input !== 'string')
        return input;
    return purify.sanitize(input, {
        ALLOWED_TAGS: ['b', 'i', 'em', 'strong', 'p', 'br', 'ul', 'ol', 'li'],
        ALLOWED_ATTR: [],
        KEEP_CONTENT: true,
    });
};
exports.sanitizeHTML = sanitizeHTML;
/**
 * Sanitize plain text input to remove potentially dangerous characters
 */
const sanitizeText = (input) => {
    if (typeof input !== 'string')
        return input;
    // Remove null bytes and control characters except newlines and tabs
    return input.replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, '');
};
exports.sanitizeText = sanitizeText;
/**
 * Recursively sanitize object properties
 */
const sanitizeObject = (obj, sanitizeFunction) => {
    if (obj === null || obj === undefined)
        return obj;
    if (typeof obj === 'string') {
        return sanitizeFunction(obj);
    }
    if (Array.isArray(obj)) {
        return obj.map(item => sanitizeObject(item, sanitizeFunction));
    }
    if (typeof obj === 'object') {
        const sanitized = {};
        for (const [key, value] of Object.entries(obj)) {
            sanitized[key] = sanitizeObject(value, sanitizeFunction);
        }
        return sanitized;
    }
    return obj;
};
/**
 * Middleware to sanitize request body, query, and params
 */
const sanitizeInput = (req, res, next) => {
    try {
        // Sanitize body
        if (req.body) {
            req.body = sanitizeObject(req.body, exports.sanitizeText);
        }
        // Sanitize query parameters
        if (req.query) {
            req.query = sanitizeObject(req.query, exports.sanitizeText);
        }
        // Sanitize URL parameters
        if (req.params) {
            req.params = sanitizeObject(req.params, exports.sanitizeText);
        }
        next();
    }
    catch (error) {
        logger_1.logger.error('Input sanitization error:', error);
        res.status(400).json({
            success: false,
            error: {
                code: 'SANITIZATION_ERROR',
                message: 'Invalid input format',
                timestamp: new Date().toISOString(),
                requestId: req.headers['x-request-id'] || 'unknown',
            },
        });
    }
};
exports.sanitizeInput = sanitizeInput;
/**
 * Middleware specifically for HTML content sanitization
 */
const sanitizeHTMLInput = (req, res, next) => {
    try {
        // Sanitize body with HTML sanitization
        if (req.body) {
            req.body = sanitizeObject(req.body, exports.sanitizeHTML);
        }
        next();
    }
    catch (error) {
        logger_1.logger.error('HTML sanitization error:', error);
        res.status(400).json({
            success: false,
            error: {
                code: 'HTML_SANITIZATION_ERROR',
                message: 'Invalid HTML content',
                timestamp: new Date().toISOString(),
                requestId: req.headers['x-request-id'] || 'unknown',
            },
        });
    }
};
exports.sanitizeHTMLInput = sanitizeHTMLInput;
/**
 * Validate file upload parameters
 */
const validateFileUpload = (req, res, next) => {
    const allowedMimeTypes = [
        'application/pdf',
        'text/plain',
        'text/markdown',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    ];
    const maxFileSize = 26214400; // 25MB
    if (req.file) {
        // Validate MIME type
        if (!allowedMimeTypes.includes(req.file.mimetype)) {
            logger_1.logger.warn('Invalid file type uploaded', {
                mimetype: req.file.mimetype,
                filename: req.file.originalname,
                ip: req.ip,
            });
            return res.status(400).json({
                success: false,
                error: {
                    code: 'INVALID_FILE_TYPE',
                    message: 'File type not allowed',
                    details: {
                        allowedTypes: allowedMimeTypes,
                        receivedType: req.file.mimetype,
                    },
                    timestamp: new Date().toISOString(),
                    requestId: req.headers['x-request-id'] || 'unknown',
                },
            });
        }
        // Validate file size
        if (req.file.size > maxFileSize) {
            logger_1.logger.warn('File too large uploaded', {
                size: req.file.size,
                maxSize: maxFileSize,
                filename: req.file.originalname,
                ip: req.ip,
            });
            return res.status(400).json({
                success: false,
                error: {
                    code: 'FILE_TOO_LARGE',
                    message: 'File size exceeds maximum allowed size',
                    details: {
                        maxSize: maxFileSize,
                        receivedSize: req.file.size,
                    },
                    timestamp: new Date().toISOString(),
                    requestId: req.headers['x-request-id'] || 'unknown',
                },
            });
        }
        // Validate filename
        const filename = req.file.originalname;
        const dangerousPatterns = [
            /\.\./, // Directory traversal
            /[<>:"|?*]/, // Invalid filename characters
            /^(CON|PRN|AUX|NUL|COM[1-9]|LPT[1-9])$/i, // Windows reserved names
        ];
        if (dangerousPatterns.some(pattern => pattern.test(filename))) {
            logger_1.logger.warn('Dangerous filename detected', {
                filename,
                ip: req.ip,
            });
            return res.status(400).json({
                success: false,
                error: {
                    code: 'INVALID_FILENAME',
                    message: 'Invalid filename',
                    timestamp: new Date().toISOString(),
                    requestId: req.headers['x-request-id'] || 'unknown',
                },
            });
        }
    }
    next();
};
exports.validateFileUpload = validateFileUpload;
/**
 * Validate and sanitize search queries
 */
const validateSearchQuery = (req, res, next) => {
    const { q, query, search } = req.query;
    const searchQuery = q || query || search;
    if (searchQuery && typeof searchQuery === 'string') {
        // Limit search query length
        if (searchQuery.length > 200) {
            return res.status(400).json({
                success: false,
                error: {
                    code: 'SEARCH_QUERY_TOO_LONG',
                    message: 'Search query is too long',
                    details: {
                        maxLength: 200,
                        receivedLength: searchQuery.length,
                    },
                    timestamp: new Date().toISOString(),
                    requestId: req.headers['x-request-id'] || 'unknown',
                },
            });
        }
        // Remove potentially dangerous characters from search
        const sanitizedQuery = searchQuery.replace(/[<>'"&()]/g, '').replace(/script|alert|eval|javascript/gi, '');
        // Update the query parameter
        if (req.query.q)
            req.query.q = sanitizedQuery;
        if (req.query.query)
            req.query.query = sanitizedQuery;
        if (req.query.search)
            req.query.search = sanitizedQuery;
    }
    next();
};
exports.validateSearchQuery = validateSearchQuery;
/**
 * Enhanced request validation middleware
 * Validates request structure and prevents common attacks
 */
const validateRequest = (req, res, next) => {
    // Check for SQL injection patterns in query parameters
    const sqlInjectionPatterns = [
        /(\b(SELECT|INSERT|UPDATE|DELETE|DROP|CREATE|ALTER|EXEC|UNION|SCRIPT)\b)/gi,
        /['";\\|*%<>^[\]{}()]/gi,
        /((\%3D)|(=))[^\n]*((\%27)|(\')|(\-\-)|(\%3B)|(;))/gi,
        /((\%27)|(\'))((\%6F)|o|(\%4F))((\%72)|r|(\%52))/gi,
    ];
    const checkForSQLInjection = (value) => {
        if (typeof value === 'string') {
            return sqlInjectionPatterns.some(pattern => pattern.test(value));
        }
        if (typeof value === 'object' && value !== null) {
            return Object.values(value).some(checkForSQLInjection);
        }
        return false;
    };
    // Check query parameters
    if (req.query && checkForSQLInjection(req.query)) {
        logger_1.logger.warn('SQL injection attempt detected in query parameters', {
            ip: req.ip,
            userAgent: req.headers['user-agent'],
            query: req.query,
            path: req.path,
        });
        return res.status(400).json({
            success: false,
            error: {
                code: 'INVALID_REQUEST',
                message: 'Invalid request parameters',
                timestamp: new Date().toISOString(),
                requestId: req.headers['x-request-id'] || 'unknown',
            },
        });
    }
    // Check request body
    if (req.body && checkForSQLInjection(req.body)) {
        logger_1.logger.warn('SQL injection attempt detected in request body', {
            ip: req.ip,
            userAgent: req.headers['user-agent'],
            path: req.path,
        });
        return res.status(400).json({
            success: false,
            error: {
                code: 'INVALID_REQUEST',
                message: 'Invalid request body',
                timestamp: new Date().toISOString(),
                requestId: req.headers['x-request-id'] || 'unknown',
            },
        });
    }
    // Validate request size
    const contentLength = parseInt(req.headers['content-length'] || '0');
    const maxBodySize = 10 * 1024 * 1024; // 10MB
    if (contentLength > maxBodySize) {
        return res.status(413).json({
            success: false,
            error: {
                code: 'REQUEST_TOO_LARGE',
                message: 'Request body too large',
                details: {
                    maxSize: maxBodySize,
                    receivedSize: contentLength,
                },
                timestamp: new Date().toISOString(),
                requestId: req.headers['x-request-id'] || 'unknown',
            },
        });
    }
    next();
};
exports.validateRequest = validateRequest;
//# sourceMappingURL=inputSanitization.js.map