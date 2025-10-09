"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.profileService = exports.ProfileService = void 0;
const client_1 = require("@prisma/client");
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const prisma = new client_1.PrismaClient();
class ProfileService {
    /**
     * Get user profile information
     */
    async getProfile(userId) {
        const user = await prisma.user.findUnique({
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
        return {
            ...user,
            preferences: user.preferences
        };
    }
    /**
     * Update user profile information
     */
    async updateProfile(userId, data) {
        const updateData = {};
        if (data.name !== undefined) {
            updateData.name = data.name;
        }
        if (data.email !== undefined) {
            // Check if email is already taken by another user
            const existingUser = await prisma.user.findFirst({
                where: {
                    email: data.email,
                    id: { not: userId }
                }
            });
            if (existingUser) {
                throw new Error('Email is already in use');
            }
            updateData.email = data.email;
            updateData.emailVerified = false; // Reset verification when email changes
        }
        if (data.preferences !== undefined) {
            // Merge with existing preferences
            const currentUser = await prisma.user.findUnique({
                where: { id: userId },
                select: { preferences: true }
            });
            const currentPreferences = currentUser?.preferences || {};
            updateData.preferences = {
                ...currentPreferences,
                ...data.preferences
            };
        }
        const updatedUser = await prisma.user.update({
            where: { id: userId },
            data: updateData,
            select: {
                id: true,
                name: true,
                email: true,
                emailVerified: true,
                preferences: true,
                updatedAt: true
            }
        });
        return {
            ...updatedUser,
            preferences: updatedUser.preferences
        };
    }
    /**
     * Change user password
     */
    async changePassword(userId, data) {
        const user = await prisma.user.findUnique({
            where: { id: userId },
            select: { passwordHash: true }
        });
        if (!user) {
            throw new Error('User not found');
        }
        // Verify current password
        const isCurrentPasswordValid = await bcryptjs_1.default.compare(data.currentPassword, user.passwordHash);
        if (!isCurrentPasswordValid) {
            throw new Error('Current password is incorrect');
        }
        // Hash new password
        const saltRounds = 12;
        const newPasswordHash = await bcryptjs_1.default.hash(data.newPassword, saltRounds);
        await prisma.user.update({
            where: { id: userId },
            data: { passwordHash: newPasswordHash }
        });
        return { success: true };
    }
    /**
     * Export user data for GDPR compliance
     */
    async exportUserData(userId, options) {
        const { format, includeFiles, includeAnalytics, dateRange } = options;
        // Base user data
        const userData = await prisma.user.findUnique({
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
        if (!userData) {
            throw new Error('User not found');
        }
        const exportData = {
            user: userData,
            topics: await prisma.topic.findMany({
                where: { userId },
                ...(dateRange && {
                    where: {
                        userId,
                        createdAt: {
                            ...(dateRange.from && { gte: new Date(dateRange.from) }),
                            ...(dateRange.to && { lte: new Date(dateRange.to) })
                        }
                    }
                })
            }),
            studyPlans: await prisma.studyPlan.findMany({
                where: { userId },
                ...(dateRange && {
                    where: {
                        userId,
                        createdAt: {
                            ...(dateRange.from && { gte: new Date(dateRange.from) }),
                            ...(dateRange.to && { lte: new Date(dateRange.to) })
                        }
                    }
                })
            }),
            quizzes: await prisma.quiz.findMany({
                where: { userId },
                ...(dateRange && {
                    where: {
                        userId,
                        createdAt: {
                            ...(dateRange.from && { gte: new Date(dateRange.from) }),
                            ...(dateRange.to && { lte: new Date(dateRange.to) })
                        }
                    }
                })
            }),
            // Note: resources table might not exist yet, commenting out for now
            // resources: await prisma.resource.findMany({
            //   where: { userId },
            //   ...(dateRange && {
            //     where: {
            //       userId,
            //       createdAt: {
            //         ...(dateRange.from && { gte: new Date(dateRange.from) }),
            //         ...(dateRange.to && { lte: new Date(dateRange.to) })
            //       }
            //     }
            //   })
            // })
        };
        if (includeFiles) {
            exportData.files = await prisma.file.findMany({
                where: { userId },
                select: {
                    id: true,
                    filename: true,
                    originalName: true,
                    mimeType: true,
                    size: true,
                    status: true,
                    metadata: true,
                    createdAt: true,
                    processedAt: true
                },
                ...(dateRange && {
                    where: {
                        userId,
                        createdAt: {
                            ...(dateRange.from && { gte: new Date(dateRange.from) }),
                            ...(dateRange.to && { lte: new Date(dateRange.to) })
                        }
                    }
                })
            });
        }
        if (includeAnalytics) {
            exportData.analytics = await prisma.analyticsEvent.findMany({
                where: { userId },
                ...(dateRange && {
                    where: {
                        userId,
                        createdAt: {
                            ...(dateRange.from && { gte: new Date(dateRange.from) }),
                            ...(dateRange.to && { lte: new Date(dateRange.to) })
                        }
                    }
                })
            });
        }
        // Add export metadata
        exportData.exportMetadata = {
            exportedAt: new Date().toISOString(),
            format,
            includeFiles,
            includeAnalytics,
            dateRange,
            version: '1.0'
        };
        return exportData;
    }
    /**
     * Delete user account and all associated data
     */
    async deleteAccount(userId, data) {
        const user = await prisma.user.findUnique({
            where: { id: userId },
            select: { passwordHash: true }
        });
        if (!user) {
            throw new Error('User not found');
        }
        // Verify password
        const isPasswordValid = await bcryptjs_1.default.compare(data.password, user.passwordHash);
        if (!isPasswordValid) {
            throw new Error('Password is incorrect');
        }
        // Verify confirmation text
        if (data.confirmation !== 'DELETE_MY_ACCOUNT') {
            throw new Error('Confirmation text is incorrect');
        }
        // Delete user and all related data (cascade delete is configured in Prisma schema)
        await prisma.user.delete({
            where: { id: userId }
        });
        return { success: true };
    }
    /**
     * Get user statistics for profile display
     */
    async getUserStats(userId) {
        const [topicsCount, studyPlansCount, quizzesCount, averageQuizScore] = await Promise.all([
            prisma.topic.count({ where: { userId } }),
            prisma.studyPlan.count({ where: { userId } }),
            prisma.quiz.count({ where: { userId, completedAt: { not: null } } }),
            prisma.quiz.findMany({
                where: {
                    userId,
                    completedAt: { not: null }
                },
                select: { results: true }
            })
        ]);
        // Calculate average quiz score from results
        let avgScore = 0;
        if (averageQuizScore.length > 0) {
            const scores = averageQuizScore
                .filter(quiz => quiz.results !== null)
                .map(quiz => {
                const results = quiz.results;
                return results?.score || 0;
            })
                .filter(score => score > 0);
            avgScore = scores.length > 0
                ? scores.reduce((sum, score) => sum + score, 0) / scores.length
                : 0;
        }
        return {
            topicsCount,
            studyPlansCount,
            completedQuizzesCount: quizzesCount,
            totalStudyTimeMinutes: 0, // Would need proper calculation from analytics
            averageQuizScore: Math.round(avgScore * 100) / 100
        };
    }
}
exports.ProfileService = ProfileService;
exports.profileService = new ProfileService();
//# sourceMappingURL=profileService.js.map