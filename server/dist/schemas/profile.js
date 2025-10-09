"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.deleteAccountSchema = exports.dataExportSchema = exports.changePasswordSchema = exports.updateProfileSchema = exports.userPreferencesSchema = void 0;
const zod_1 = require("zod");
// User preferences schema
exports.userPreferencesSchema = zod_1.z.object({
    dailyStudyMinutes: zod_1.z.number().min(1).max(1440).optional(),
    theme: zod_1.z.enum(['light', 'dark', 'system']).optional(),
    notifications: zod_1.z.object({
        email: zod_1.z.boolean().optional(),
        push: zod_1.z.boolean().optional(),
        studyReminders: zod_1.z.boolean().optional(),
        weeklyProgress: zod_1.z.boolean().optional(),
        quizResults: zod_1.z.boolean().optional()
    }).optional(),
    timezone: zod_1.z.string().optional(),
    language: zod_1.z.string().optional(),
    privacy: zod_1.z.object({
        profileVisibility: zod_1.z.enum(['public', 'private']).optional(),
        shareProgress: zod_1.z.boolean().optional(),
        allowAnalytics: zod_1.z.boolean().optional()
    }).optional()
});
// Update profile schema
exports.updateProfileSchema = zod_1.z.object({
    name: zod_1.z.string().min(1).max(255).optional(),
    email: zod_1.z.string().email().optional(),
    preferences: exports.userPreferencesSchema.optional()
});
// Change password schema
exports.changePasswordSchema = zod_1.z.object({
    currentPassword: zod_1.z.string().min(1),
    newPassword: zod_1.z.string().min(8).max(128)
});
// Data export schema
exports.dataExportSchema = zod_1.z.object({
    format: zod_1.z.enum(['json', 'csv']),
    includeFiles: zod_1.z.boolean().default(false),
    includeAnalytics: zod_1.z.boolean().default(true),
    dateRange: zod_1.z.object({
        from: zod_1.z.string().datetime().optional(),
        to: zod_1.z.string().datetime().optional()
    }).optional()
});
// Account deletion schema
exports.deleteAccountSchema = zod_1.z.object({
    password: zod_1.z.string().min(1),
    confirmation: zod_1.z.literal('DELETE_MY_ACCOUNT')
});
//# sourceMappingURL=profile.js.map