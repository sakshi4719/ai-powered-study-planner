"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthService = void 0;
const prisma_1 = require("../utils/prisma");
const auth_1 = require("../utils/auth");
class AuthService {
    /**
     * Register a new user
     */
    async register(data) {
        // Check if user already exists
        const existingUser = await prisma_1.prisma.user.findUnique({
            where: { email: data.email }
        });
        if (existingUser) {
            throw new Error('User with this email already exists');
        }
        // Hash password
        const passwordHash = await (0, auth_1.hashPassword)(data.password);
        // Create user
        const user = await prisma_1.prisma.user.create({
            data: {
                name: data.name,
                email: data.email,
                passwordHash,
                emailVerified: false,
                preferences: {
                    dailyStudyMinutes: 60,
                    theme: 'system',
                    notifications: {
                        email: true,
                        push: false,
                        studyReminders: true
                    },
                    timezone: 'UTC',
                    language: 'en'
                }
            }
        });
        // Generate tokens
        const tokens = (0, auth_1.generateTokens)(user.id, user.email);
        // Generate email verification token (in a real app, you'd send this via email)
        const emailVerificationToken = (0, auth_1.generateEmailVerificationToken)(user.id, user.email);
        // TODO: Send verification email
        console.log(`Email verification token for ${user.email}: ${emailVerificationToken}`);
        return {
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                emailVerified: user.emailVerified
            },
            tokens
        };
    }
    /**
     * Login user
     */
    async login(data) {
        // Find user by email
        const user = await prisma_1.prisma.user.findUnique({
            where: { email: data.email }
        });
        if (!user) {
            throw new Error('Invalid email or password');
        }
        // Verify password
        const isValidPassword = await (0, auth_1.verifyPassword)(data.password, user.passwordHash);
        if (!isValidPassword) {
            throw new Error('Invalid email or password');
        }
        // Generate tokens
        const tokens = (0, auth_1.generateTokens)(user.id, user.email);
        return {
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                emailVerified: user.emailVerified
            },
            tokens
        };
    }
    /**
     * Refresh access token
     */
    async refreshToken(refreshToken) {
        try {
            // Verify refresh token
            const decoded = (0, auth_1.verifyRefreshToken)(refreshToken);
            // Check if user still exists
            const user = await prisma_1.prisma.user.findUnique({
                where: { id: decoded.userId }
            });
            if (!user) {
                throw new Error('User not found');
            }
            // Generate new tokens
            return (0, auth_1.generateTokens)(user.id, user.email);
        }
        catch (error) {
            throw new Error('Invalid refresh token');
        }
    }
    /**
     * Verify email address
     */
    async verifyEmail(token) {
        try {
            const decoded = (0, auth_1.verifyEmailVerificationToken)(token);
            // Update user's email verification status
            await prisma_1.prisma.user.update({
                where: { id: decoded.userId },
                data: { emailVerified: true }
            });
        }
        catch (error) {
            throw new Error('Invalid or expired verification token');
        }
    }
    /**
     * Send password reset email
     */
    async forgotPassword(data) {
        const user = await prisma_1.prisma.user.findUnique({
            where: { email: data.email }
        });
        if (!user) {
            // Don't reveal if email exists or not for security
            return;
        }
        // Generate password reset token
        const resetToken = (0, auth_1.generatePasswordResetToken)(user.id, user.email);
        // TODO: Send password reset email
        console.log(`Password reset token for ${user.email}: ${resetToken}`);
    }
    /**
     * Reset password
     */
    async resetPassword(data) {
        try {
            const decoded = (0, auth_1.verifyPasswordResetToken)(data.token);
            // Hash new password
            const passwordHash = await (0, auth_1.hashPassword)(data.password);
            // Update user's password
            await prisma_1.prisma.user.update({
                where: { id: decoded.userId },
                data: { passwordHash }
            });
        }
        catch (error) {
            throw new Error('Invalid or expired reset token');
        }
    }
    /**
     * Get user by ID
     */
    async getUserById(userId) {
        const user = await prisma_1.prisma.user.findUnique({
            where: { id: userId },
            select: {
                id: true,
                name: true,
                email: true,
                emailVerified: true,
                preferences: true,
                createdAt: true,
                updatedAt: true
            }
        });
        if (!user) {
            throw new Error('User not found');
        }
        return user;
    }
}
exports.AuthService = AuthService;
//# sourceMappingURL=authService.js.map