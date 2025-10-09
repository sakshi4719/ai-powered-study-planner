/**
 * General API rate limiting
 * Production: 100 requests per 15 minutes per IP
 * Development: 1000 requests per 15 minutes per IP
 */
export declare const generalRateLimit: import("express-rate-limit").RateLimitRequestHandler;
/**
 * Strict rate limiting for authentication endpoints
 * Production: 5 requests per 15 minutes per IP
 * Development: 50 requests per 15 minutes per IP
 */
export declare const authRateLimit: import("express-rate-limit").RateLimitRequestHandler;
/**
 * File upload rate limiting
 * Production: 10 uploads per hour per IP
 * Development: 100 uploads per hour per IP
 */
export declare const uploadRateLimit: import("express-rate-limit").RateLimitRequestHandler;
/**
 * Slow down middleware for repeated requests
 * Gradually increases response time for repeated requests
 */
export declare const speedLimiter: import("express-rate-limit").RateLimitRequestHandler;
/**
 * Admin endpoints rate limiting
 * Production: 20 requests per hour per IP
 * Development: 200 requests per hour per IP
 */
export declare const adminRateLimit: import("express-rate-limit").RateLimitRequestHandler;
//# sourceMappingURL=rateLimiting.d.ts.map