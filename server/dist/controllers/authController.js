"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.register = register;
exports.login = login;
exports.refreshToken = refreshToken;
exports.verifyEmail = verifyEmail;
exports.forgotPassword = forgotPassword;
exports.resetPassword = resetPassword;
exports.getProfile = getProfile;
const authService_1 = require("../services/authService");
const auth_1 = require("../schemas/auth");
const zod_1 = require("zod");
const authService = new authService_1.AuthService();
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
    const statusCode = error.message.includes('already exists') ? 409 :
        error.message.includes('Invalid email or password') ? 401 :
            error.message.includes('not found') ? 404 :
                error.message.includes('Invalid') || error.message.includes('expired') ? 400 :
                    500;
    const errorCode = error.message.includes('already exists') ? 'USER_EXISTS' :
        error.message.includes('Invalid email or password') ? 'INVALID_CREDENTIALS' :
            error.message.includes('not found') ? 'USER_NOT_FOUND' :
                error.message.includes('Invalid') || error.message.includes('expired') ? 'INVALID_TOKEN' :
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
 * Register a new user
 */
async function register(req, res) {
    try {
        const validatedData = auth_1.registerSchema.parse(req.body);
        const result = await authService.register(validatedData);
        res.status(201).json({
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
 * Login user
 */
async function login(req, res) {
    try {
        const validatedData = auth_1.loginSchema.parse(req.body);
        const result = await authService.login(validatedData);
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
 * Refresh access token
 */
async function refreshToken(req, res) {
    try {
        const validatedData = auth_1.refreshTokenSchema.parse(req.body);
        const tokens = await authService.refreshToken(validatedData.refreshToken);
        res.json({
            success: true,
            data: { tokens }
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
 * Verify email address
 */
async function verifyEmail(req, res) {
    try {
        const validatedData = auth_1.verifyEmailSchema.parse(req.body);
        await authService.verifyEmail(validatedData.token);
        res.json({
            success: true,
            message: 'Email verified successfully'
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
 * Send password reset email
 */
async function forgotPassword(req, res) {
    try {
        const validatedData = auth_1.forgotPasswordSchema.parse(req.body);
        await authService.forgotPassword(validatedData);
        res.json({
            success: true,
            message: 'If an account with that email exists, a password reset link has been sent'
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
 * Reset password
 */
async function resetPassword(req, res) {
    try {
        const validatedData = auth_1.resetPasswordSchema.parse(req.body);
        await authService.resetPassword(validatedData);
        res.json({
            success: true,
            message: 'Password reset successfully'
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
 * Get current user profile
 */
async function getProfile(req, res) {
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
        const user = await authService.getUserById(req.user.userId);
        res.json({
            success: true,
            data: { user }
        });
    }
    catch (error) {
        return handleServiceError(error, res);
    }
}
//# sourceMappingURL=authController.js.map