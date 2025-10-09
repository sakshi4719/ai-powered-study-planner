"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.apiSecurity = exports.ipValidation = exports.requestId = exports.corsOptions = exports.securityHeaders = void 0;
const env_1 = require("@/config/env");
/**
 * Enhanced security headers middleware
 * Adds comprehensive security headers beyond what helmet provides
 */
const securityHeaders = (req, res, next) => {
    // Content Security Policy (CSP)
    const cspDirectives = [
        "default-src 'self'",
        "script-src 'self' 'unsafe-inline' 'unsafe-eval'", // Allow inline scripts for development
        "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
        "font-src 'self' https://fonts.gstatic.com",
        "img-src 'self' data: https:",
        "connect-src 'self' https://api.openai.com https://*.amazonaws.com",
        "frame-ancestors 'none'",
        "base-uri 'self'",
        "form-action 'self'",
    ];
    // Stricter CSP for production
    if (env_1.env.NODE_ENV === 'production') {
        cspDirectives[1] = "script-src 'self'"; // Remove unsafe-inline and unsafe-eval
    }
    res.setHeader('Content-Security-Policy', cspDirectives.join('; '));
    // Strict Transport Security (HSTS)
    if (env_1.env.NODE_ENV === 'production') {
        res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains; preload');
    }
    // X-Content-Type-Options
    res.setHeader('X-Content-Type-Options', 'nosniff');
    // X-Frame-Options
    res.setHeader('X-Frame-Options', 'DENY');
    // X-XSS-Protection
    res.setHeader('X-XSS-Protection', '1; mode=block');
    // Referrer Policy
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    // Permissions Policy (formerly Feature Policy)
    const permissionsPolicy = [
        'camera=()',
        'microphone=()',
        'geolocation=()',
        'payment=()',
        'usb=()',
        'magnetometer=()',
        'gyroscope=()',
        'accelerometer=()',
    ];
    res.setHeader('Permissions-Policy', permissionsPolicy.join(', '));
    // Cross-Origin Embedder Policy
    res.setHeader('Cross-Origin-Embedder-Policy', 'require-corp');
    // Cross-Origin Opener Policy
    res.setHeader('Cross-Origin-Opener-Policy', 'same-origin');
    // Cross-Origin Resource Policy
    res.setHeader('Cross-Origin-Resource-Policy', 'same-origin');
    // Remove server information
    res.removeHeader('X-Powered-By');
    res.removeHeader('Server');
    // Add custom security headers
    res.setHeader('X-Request-ID', req.headers['x-request-id'] || 'unknown');
    res.setHeader('X-API-Version', '1.0.0');
    next();
};
exports.securityHeaders = securityHeaders;
/**
 * CORS configuration with enhanced security
 */
exports.corsOptions = {
    origin: (origin, callback) => {
        // Allow requests with no origin (mobile apps, Postman, etc.)
        if (!origin)
            return callback(null, true);
        const allowedOrigins = [
            env_1.env.CORS_ORIGIN,
            'http://localhost:3000',
            'http://localhost:5173',
            'http://127.0.0.1:3000',
            'http://127.0.0.1:5173',
        ];
        // In production, be more restrictive
        if (env_1.env.NODE_ENV === 'production') {
            if (allowedOrigins.includes(origin)) {
                callback(null, true);
            }
            else {
                callback(new Error('Not allowed by CORS'), false);
            }
        }
        else {
            // In development, allow localhost with any port
            if (origin.startsWith('http://localhost:') || origin.startsWith('http://127.0.0.1:') || allowedOrigins.includes(origin)) {
                callback(null, true);
            }
            else {
                callback(new Error('Not allowed by CORS'), false);
            }
        }
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
    allowedHeaders: [
        'Origin',
        'X-Requested-With',
        'Content-Type',
        'Accept',
        'Authorization',
        'X-Request-ID',
        'X-API-Key',
    ],
    exposedHeaders: [
        'X-Request-ID',
        'X-API-Version',
        'X-RateLimit-Limit',
        'X-RateLimit-Remaining',
        'X-RateLimit-Reset',
    ],
    maxAge: 86400, // 24 hours
};
/**
 * Request ID middleware
 * Adds unique request ID for tracking
 */
const requestId = (req, res, next) => {
    const requestId = req.headers['x-request-id'] ||
        `req_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    req.headers['x-request-id'] = requestId;
    res.setHeader('X-Request-ID', requestId);
    next();
};
exports.requestId = requestId;
/**
 * IP validation middleware
 * Blocks requests from known malicious IPs or patterns
 */
const ipValidation = (req, res, next) => {
    const clientIP = req.ip || req.connection.remoteAddress || 'unknown';
    // Block private IP ranges in production (except for load balancers)
    if (env_1.env.NODE_ENV === 'production') {
        const privateIPPatterns = [
            /^10\./,
            /^172\.(1[6-9]|2[0-9]|3[0-1])\./,
            /^192\.168\./,
            /^127\./,
            /^169\.254\./,
            /^::1$/,
            /^fc00:/,
            /^fe80:/,
        ];
        // Allow if behind a reverse proxy (common in production)
        const forwardedFor = req.headers['x-forwarded-for'];
        if (!forwardedFor && privateIPPatterns.some(pattern => pattern.test(clientIP))) {
            return res.status(403).json({
                success: false,
                error: {
                    code: 'FORBIDDEN_IP',
                    message: 'Access denied',
                    timestamp: new Date().toISOString(),
                },
            });
        }
    }
    next();
};
exports.ipValidation = ipValidation;
/**
 * Enhanced security middleware for API endpoints
 * Adds additional protection layers
 */
const apiSecurity = (req, res, next) => {
    // Block requests with suspicious user agents
    const userAgent = req.headers['user-agent'] || '';
    const suspiciousAgents = [
        /bot/i,
        /crawler/i,
        /spider/i,
        /scraper/i,
        /curl/i,
        /wget/i,
        /python/i,
        /java/i,
        /go-http-client/i,
    ];
    // Allow legitimate bots in development
    if (env_1.env.NODE_ENV === 'production' && suspiciousAgents.some(pattern => pattern.test(userAgent))) {
        return res.status(403).json({
            success: false,
            error: {
                code: 'SUSPICIOUS_USER_AGENT',
                message: 'Access denied',
                timestamp: new Date().toISOString(),
            },
        });
    }
    // Validate Content-Type for POST/PUT requests
    if (['POST', 'PUT', 'PATCH'].includes(req.method)) {
        const contentType = req.headers['content-type'] || '';
        const allowedContentTypes = [
            'application/json',
            'application/x-www-form-urlencoded',
            'multipart/form-data',
        ];
        if (!allowedContentTypes.some(type => contentType.includes(type))) {
            return res.status(400).json({
                success: false,
                error: {
                    code: 'INVALID_CONTENT_TYPE',
                    message: 'Invalid content type',
                    timestamp: new Date().toISOString(),
                },
            });
        }
    }
    // Add security timing headers
    res.setHeader('X-Response-Time', Date.now().toString());
    next();
};
exports.apiSecurity = apiSecurity;
//# sourceMappingURL=securityHeaders.js.map