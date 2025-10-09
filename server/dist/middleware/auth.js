"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.authenticateToken = authenticateToken;
exports.optionalAuth = optionalAuth;
const auth_1 = require("../utils/auth");
/**
 * Authentication middleware to protect routes
 */
function authenticateToken(req, res, next) {
    const authHeader = req.headers.authorization;
    const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN
    if (!token) {
        return res.status(401).json({
            success: false,
            error: {
                code: 'MISSING_TOKEN',
                message: 'Access token is required',
                timestamp: new Date().toISOString(),
                requestId: req.headers['x-request-id'] || 'unknown'
            }
        });
    }
    try {
        const decoded = (0, auth_1.verifyAccessToken)(token);
        req.user = {
            id: decoded.userId,
            userId: decoded.userId,
            email: decoded.email
        };
        next();
    }
    catch (error) {
        return res.status(403).json({
            success: false,
            error: {
                code: 'INVALID_TOKEN',
                message: 'Invalid or expired access token',
                timestamp: new Date().toISOString(),
                requestId: req.headers['x-request-id'] || 'unknown'
            }
        });
    }
}
/**
 * Optional authentication middleware - doesn't fail if no token provided
 */
function optionalAuth(req, res, next) {
    const authHeader = req.headers.authorization;
    const token = authHeader && authHeader.split(' ')[1];
    if (!token) {
        return next();
    }
    try {
        const decoded = (0, auth_1.verifyAccessToken)(token);
        req.user = {
            id: decoded.userId,
            userId: decoded.userId,
            email: decoded.email
        };
    }
    catch (error) {
        // Ignore token errors in optional auth
    }
    next();
}
//# sourceMappingURL=auth.js.map