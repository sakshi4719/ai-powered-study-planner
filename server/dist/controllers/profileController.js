"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.profileController = exports.ProfileController = void 0;
const profileService_1 = require("../services/profileService");
const profile_1 = require("../schemas/profile");
const logger_1 = require("../utils/logger");
class ProfileController {
    /**
     * GET /api/profile
     * Get user profile information
     */
    async getProfile(req, res) {
        try {
            const profile = await profileService_1.profileService.getProfile(req.user.userId);
            res.json({
                success: true,
                data: profile
            });
        }
        catch (error) {
            logger_1.logger.error('Error getting profile:', error);
            res.status(500).json({
                success: false,
                error: {
                    code: 'PROFILE_FETCH_ERROR',
                    message: 'Failed to fetch profile',
                    timestamp: new Date().toISOString(),
                    requestId: req.headers['x-request-id'] || 'unknown'
                }
            });
        }
    }
    /**
     * PUT /api/profile
     * Update user profile information
     */
    async updateProfile(req, res) {
        try {
            const validatedData = profile_1.updateProfileSchema.parse(req.body);
            const updatedProfile = await profileService_1.profileService.updateProfile(req.user.userId, validatedData);
            res.json({
                success: true,
                data: updatedProfile,
                message: 'Profile updated successfully'
            });
        }
        catch (error) {
            logger_1.logger.error('Error updating profile:', error);
            if (error instanceof Error) {
                if (error.message === 'Email is already in use') {
                    return res.status(409).json({
                        success: false,
                        error: {
                            code: 'EMAIL_ALREADY_EXISTS',
                            message: 'Email is already in use',
                            timestamp: new Date().toISOString(),
                            requestId: req.headers['x-request-id'] || 'unknown'
                        }
                    });
                }
            }
            res.status(500).json({
                success: false,
                error: {
                    code: 'PROFILE_UPDATE_ERROR',
                    message: 'Failed to update profile',
                    timestamp: new Date().toISOString(),
                    requestId: req.headers['x-request-id'] || 'unknown'
                }
            });
        }
    }
    /**
     * POST /api/profile/change-password
     * Change user password
     */
    async changePassword(req, res) {
        try {
            const validatedData = profile_1.changePasswordSchema.parse(req.body);
            await profileService_1.profileService.changePassword(req.user.userId, validatedData);
            res.json({
                success: true,
                message: 'Password changed successfully'
            });
        }
        catch (error) {
            logger_1.logger.error('Error changing password:', error);
            if (error instanceof Error) {
                if (error.message === 'Current password is incorrect') {
                    return res.status(400).json({
                        success: false,
                        error: {
                            code: 'INVALID_CURRENT_PASSWORD',
                            message: 'Current password is incorrect',
                            timestamp: new Date().toISOString(),
                            requestId: req.headers['x-request-id'] || 'unknown'
                        }
                    });
                }
            }
            res.status(500).json({
                success: false,
                error: {
                    code: 'PASSWORD_CHANGE_ERROR',
                    message: 'Failed to change password',
                    timestamp: new Date().toISOString(),
                    requestId: req.headers['x-request-id'] || 'unknown'
                }
            });
        }
    }
    /**
     * POST /api/profile/export
     * Export user data for GDPR compliance
     */
    async exportData(req, res) {
        try {
            const validatedData = profile_1.dataExportSchema.parse(req.body);
            const exportData = await profileService_1.profileService.exportUserData(req.user.userId, validatedData);
            const filename = `syllabyte-data-export-${req.user.userId}-${Date.now()}.${validatedData.format}`;
            if (validatedData.format === 'json') {
                res.setHeader('Content-Type', 'application/json');
                res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
                res.json(exportData);
            }
            else if (validatedData.format === 'csv') {
                // Convert to CSV format (simplified implementation)
                const csvData = this.convertToCSV(exportData);
                res.setHeader('Content-Type', 'text/csv');
                res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
                res.send(csvData);
            }
        }
        catch (error) {
            logger_1.logger.error('Error exporting data:', error);
            res.status(500).json({
                success: false,
                error: {
                    code: 'DATA_EXPORT_ERROR',
                    message: 'Failed to export data',
                    timestamp: new Date().toISOString(),
                    requestId: req.headers['x-request-id'] || 'unknown'
                }
            });
        }
    }
    /**
     * DELETE /api/profile/account
     * Delete user account and all associated data
     */
    async deleteAccount(req, res) {
        try {
            const validatedData = profile_1.deleteAccountSchema.parse(req.body);
            await profileService_1.profileService.deleteAccount(req.user.userId, validatedData);
            res.json({
                success: true,
                message: 'Account deleted successfully'
            });
        }
        catch (error) {
            logger_1.logger.error('Error deleting account:', error);
            if (error instanceof Error) {
                if (error.message === 'Password is incorrect') {
                    return res.status(400).json({
                        success: false,
                        error: {
                            code: 'INVALID_PASSWORD',
                            message: 'Password is incorrect',
                            timestamp: new Date().toISOString(),
                            requestId: req.headers['x-request-id'] || 'unknown'
                        }
                    });
                }
                if (error.message === 'Confirmation text is incorrect') {
                    return res.status(400).json({
                        success: false,
                        error: {
                            code: 'INVALID_CONFIRMATION',
                            message: 'Confirmation text is incorrect',
                            timestamp: new Date().toISOString(),
                            requestId: req.headers['x-request-id'] || 'unknown'
                        }
                    });
                }
            }
            res.status(500).json({
                success: false,
                error: {
                    code: 'ACCOUNT_DELETE_ERROR',
                    message: 'Failed to delete account',
                    timestamp: new Date().toISOString(),
                    requestId: req.headers['x-request-id'] || 'unknown'
                }
            });
        }
    }
    /**
     * GET /api/profile/stats
     * Get user statistics for profile display
     */
    async getStats(req, res) {
        try {
            const stats = await profileService_1.profileService.getUserStats(req.user.userId);
            res.json({
                success: true,
                data: stats
            });
        }
        catch (error) {
            logger_1.logger.error('Error getting user stats:', error);
            res.status(500).json({
                success: false,
                error: {
                    code: 'STATS_FETCH_ERROR',
                    message: 'Failed to fetch user statistics',
                    timestamp: new Date().toISOString(),
                    requestId: req.headers['x-request-id'] || 'unknown'
                }
            });
        }
    }
    /**
     * Helper method to convert data to CSV format
     */
    convertToCSV(data) {
        const csvRows = [];
        // Add header
        csvRows.push('Section,Field,Value');
        // Add user data
        if (data.user) {
            Object.entries(data.user).forEach(([key, value]) => {
                csvRows.push(`User,${key},"${String(value).replace(/"/g, '""')}"`);
            });
        }
        // Add topics data
        if (data.topics && Array.isArray(data.topics)) {
            data.topics.forEach((topic, index) => {
                Object.entries(topic).forEach(([key, value]) => {
                    csvRows.push(`Topic ${index + 1},${key},"${String(value).replace(/"/g, '""')}"`);
                });
            });
        }
        // Add study plans data
        if (data.studyPlans && Array.isArray(data.studyPlans)) {
            data.studyPlans.forEach((plan, index) => {
                Object.entries(plan).forEach(([key, value]) => {
                    csvRows.push(`Study Plan ${index + 1},${key},"${String(value).replace(/"/g, '""')}"`);
                });
            });
        }
        // Add quizzes data
        if (data.quizzes && Array.isArray(data.quizzes)) {
            data.quizzes.forEach((quiz, index) => {
                Object.entries(quiz).forEach(([key, value]) => {
                    csvRows.push(`Quiz ${index + 1},${key},"${String(value).replace(/"/g, '""')}"`);
                });
            });
        }
        return csvRows.join('\n');
    }
}
exports.ProfileController = ProfileController;
exports.profileController = new ProfileController();
//# sourceMappingURL=profileController.js.map