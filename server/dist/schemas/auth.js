"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.verifyEmailSchema = exports.resetPasswordSchema = exports.forgotPasswordSchema = exports.refreshTokenSchema = exports.loginSchema = exports.registerSchema = void 0;
const zod_1 = require("zod");
exports.registerSchema = zod_1.z.object({
    name: zod_1.z.string()
        .min(2, 'Name must be at least 2 characters')
        .max(100, 'Name must be less than 100 characters')
        .trim(),
    email: zod_1.z.string()
        .email('Invalid email address')
        .toLowerCase()
        .trim(),
    password: zod_1.z.string()
        .min(8, 'Password must be at least 8 characters')
        .max(128, 'Password must be less than 128 characters')
        .regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/, 'Password must contain at least one lowercase letter, one uppercase letter, and one number')
});
exports.loginSchema = zod_1.z.object({
    email: zod_1.z.string()
        .email('Invalid email address')
        .toLowerCase()
        .trim(),
    password: zod_1.z.string()
        .min(1, 'Password is required')
});
exports.refreshTokenSchema = zod_1.z.object({
    refreshToken: zod_1.z.string()
        .min(1, 'Refresh token is required')
});
exports.forgotPasswordSchema = zod_1.z.object({
    email: zod_1.z.string()
        .email('Invalid email address')
        .toLowerCase()
        .trim()
});
exports.resetPasswordSchema = zod_1.z.object({
    token: zod_1.z.string()
        .min(1, 'Reset token is required'),
    password: zod_1.z.string()
        .min(8, 'Password must be at least 8 characters')
        .max(128, 'Password must be less than 128 characters')
        .regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/, 'Password must contain at least one lowercase letter, one uppercase letter, and one number')
});
exports.verifyEmailSchema = zod_1.z.object({
    token: zod_1.z.string()
        .min(1, 'Verification token is required')
});
//# sourceMappingURL=auth.js.map