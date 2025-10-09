import { z } from 'zod';
export declare const userPreferencesSchema: z.ZodObject<{
    dailyStudyMinutes: z.ZodOptional<z.ZodNumber>;
    theme: z.ZodOptional<z.ZodEnum<["light", "dark", "system"]>>;
    notifications: z.ZodOptional<z.ZodObject<{
        email: z.ZodOptional<z.ZodBoolean>;
        push: z.ZodOptional<z.ZodBoolean>;
        studyReminders: z.ZodOptional<z.ZodBoolean>;
        weeklyProgress: z.ZodOptional<z.ZodBoolean>;
        quizResults: z.ZodOptional<z.ZodBoolean>;
    }, "strip", z.ZodTypeAny, {
        push?: boolean | undefined;
        email?: boolean | undefined;
        studyReminders?: boolean | undefined;
        weeklyProgress?: boolean | undefined;
        quizResults?: boolean | undefined;
    }, {
        push?: boolean | undefined;
        email?: boolean | undefined;
        studyReminders?: boolean | undefined;
        weeklyProgress?: boolean | undefined;
        quizResults?: boolean | undefined;
    }>>;
    timezone: z.ZodOptional<z.ZodString>;
    language: z.ZodOptional<z.ZodString>;
    privacy: z.ZodOptional<z.ZodObject<{
        profileVisibility: z.ZodOptional<z.ZodEnum<["public", "private"]>>;
        shareProgress: z.ZodOptional<z.ZodBoolean>;
        allowAnalytics: z.ZodOptional<z.ZodBoolean>;
    }, "strip", z.ZodTypeAny, {
        profileVisibility?: "public" | "private" | undefined;
        shareProgress?: boolean | undefined;
        allowAnalytics?: boolean | undefined;
    }, {
        profileVisibility?: "public" | "private" | undefined;
        shareProgress?: boolean | undefined;
        allowAnalytics?: boolean | undefined;
    }>>;
}, "strip", z.ZodTypeAny, {
    notifications?: {
        push?: boolean | undefined;
        email?: boolean | undefined;
        studyReminders?: boolean | undefined;
        weeklyProgress?: boolean | undefined;
        quizResults?: boolean | undefined;
    } | undefined;
    dailyStudyMinutes?: number | undefined;
    theme?: "system" | "light" | "dark" | undefined;
    timezone?: string | undefined;
    language?: string | undefined;
    privacy?: {
        profileVisibility?: "public" | "private" | undefined;
        shareProgress?: boolean | undefined;
        allowAnalytics?: boolean | undefined;
    } | undefined;
}, {
    notifications?: {
        push?: boolean | undefined;
        email?: boolean | undefined;
        studyReminders?: boolean | undefined;
        weeklyProgress?: boolean | undefined;
        quizResults?: boolean | undefined;
    } | undefined;
    dailyStudyMinutes?: number | undefined;
    theme?: "system" | "light" | "dark" | undefined;
    timezone?: string | undefined;
    language?: string | undefined;
    privacy?: {
        profileVisibility?: "public" | "private" | undefined;
        shareProgress?: boolean | undefined;
        allowAnalytics?: boolean | undefined;
    } | undefined;
}>;
export declare const updateProfileSchema: z.ZodObject<{
    name: z.ZodOptional<z.ZodString>;
    email: z.ZodOptional<z.ZodString>;
    preferences: z.ZodOptional<z.ZodObject<{
        dailyStudyMinutes: z.ZodOptional<z.ZodNumber>;
        theme: z.ZodOptional<z.ZodEnum<["light", "dark", "system"]>>;
        notifications: z.ZodOptional<z.ZodObject<{
            email: z.ZodOptional<z.ZodBoolean>;
            push: z.ZodOptional<z.ZodBoolean>;
            studyReminders: z.ZodOptional<z.ZodBoolean>;
            weeklyProgress: z.ZodOptional<z.ZodBoolean>;
            quizResults: z.ZodOptional<z.ZodBoolean>;
        }, "strip", z.ZodTypeAny, {
            push?: boolean | undefined;
            email?: boolean | undefined;
            studyReminders?: boolean | undefined;
            weeklyProgress?: boolean | undefined;
            quizResults?: boolean | undefined;
        }, {
            push?: boolean | undefined;
            email?: boolean | undefined;
            studyReminders?: boolean | undefined;
            weeklyProgress?: boolean | undefined;
            quizResults?: boolean | undefined;
        }>>;
        timezone: z.ZodOptional<z.ZodString>;
        language: z.ZodOptional<z.ZodString>;
        privacy: z.ZodOptional<z.ZodObject<{
            profileVisibility: z.ZodOptional<z.ZodEnum<["public", "private"]>>;
            shareProgress: z.ZodOptional<z.ZodBoolean>;
            allowAnalytics: z.ZodOptional<z.ZodBoolean>;
        }, "strip", z.ZodTypeAny, {
            profileVisibility?: "public" | "private" | undefined;
            shareProgress?: boolean | undefined;
            allowAnalytics?: boolean | undefined;
        }, {
            profileVisibility?: "public" | "private" | undefined;
            shareProgress?: boolean | undefined;
            allowAnalytics?: boolean | undefined;
        }>>;
    }, "strip", z.ZodTypeAny, {
        notifications?: {
            push?: boolean | undefined;
            email?: boolean | undefined;
            studyReminders?: boolean | undefined;
            weeklyProgress?: boolean | undefined;
            quizResults?: boolean | undefined;
        } | undefined;
        dailyStudyMinutes?: number | undefined;
        theme?: "system" | "light" | "dark" | undefined;
        timezone?: string | undefined;
        language?: string | undefined;
        privacy?: {
            profileVisibility?: "public" | "private" | undefined;
            shareProgress?: boolean | undefined;
            allowAnalytics?: boolean | undefined;
        } | undefined;
    }, {
        notifications?: {
            push?: boolean | undefined;
            email?: boolean | undefined;
            studyReminders?: boolean | undefined;
            weeklyProgress?: boolean | undefined;
            quizResults?: boolean | undefined;
        } | undefined;
        dailyStudyMinutes?: number | undefined;
        theme?: "system" | "light" | "dark" | undefined;
        timezone?: string | undefined;
        language?: string | undefined;
        privacy?: {
            profileVisibility?: "public" | "private" | undefined;
            shareProgress?: boolean | undefined;
            allowAnalytics?: boolean | undefined;
        } | undefined;
    }>>;
}, "strip", z.ZodTypeAny, {
    name?: string | undefined;
    email?: string | undefined;
    preferences?: {
        notifications?: {
            push?: boolean | undefined;
            email?: boolean | undefined;
            studyReminders?: boolean | undefined;
            weeklyProgress?: boolean | undefined;
            quizResults?: boolean | undefined;
        } | undefined;
        dailyStudyMinutes?: number | undefined;
        theme?: "system" | "light" | "dark" | undefined;
        timezone?: string | undefined;
        language?: string | undefined;
        privacy?: {
            profileVisibility?: "public" | "private" | undefined;
            shareProgress?: boolean | undefined;
            allowAnalytics?: boolean | undefined;
        } | undefined;
    } | undefined;
}, {
    name?: string | undefined;
    email?: string | undefined;
    preferences?: {
        notifications?: {
            push?: boolean | undefined;
            email?: boolean | undefined;
            studyReminders?: boolean | undefined;
            weeklyProgress?: boolean | undefined;
            quizResults?: boolean | undefined;
        } | undefined;
        dailyStudyMinutes?: number | undefined;
        theme?: "system" | "light" | "dark" | undefined;
        timezone?: string | undefined;
        language?: string | undefined;
        privacy?: {
            profileVisibility?: "public" | "private" | undefined;
            shareProgress?: boolean | undefined;
            allowAnalytics?: boolean | undefined;
        } | undefined;
    } | undefined;
}>;
export declare const changePasswordSchema: z.ZodObject<{
    currentPassword: z.ZodString;
    newPassword: z.ZodString;
}, "strip", z.ZodTypeAny, {
    currentPassword: string;
    newPassword: string;
}, {
    currentPassword: string;
    newPassword: string;
}>;
export declare const dataExportSchema: z.ZodObject<{
    format: z.ZodEnum<["json", "csv"]>;
    includeFiles: z.ZodDefault<z.ZodBoolean>;
    includeAnalytics: z.ZodDefault<z.ZodBoolean>;
    dateRange: z.ZodOptional<z.ZodObject<{
        from: z.ZodOptional<z.ZodString>;
        to: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
        to?: string | undefined;
        from?: string | undefined;
    }, {
        to?: string | undefined;
        from?: string | undefined;
    }>>;
}, "strip", z.ZodTypeAny, {
    format: "json" | "csv";
    includeFiles: boolean;
    includeAnalytics: boolean;
    dateRange?: {
        to?: string | undefined;
        from?: string | undefined;
    } | undefined;
}, {
    format: "json" | "csv";
    dateRange?: {
        to?: string | undefined;
        from?: string | undefined;
    } | undefined;
    includeFiles?: boolean | undefined;
    includeAnalytics?: boolean | undefined;
}>;
export declare const deleteAccountSchema: z.ZodObject<{
    password: z.ZodString;
    confirmation: z.ZodLiteral<"DELETE_MY_ACCOUNT">;
}, "strip", z.ZodTypeAny, {
    password: string;
    confirmation: "DELETE_MY_ACCOUNT";
}, {
    password: string;
    confirmation: "DELETE_MY_ACCOUNT";
}>;
export type UserPreferences = z.infer<typeof userPreferencesSchema>;
export type UpdateProfileRequest = z.infer<typeof updateProfileSchema>;
export type ChangePasswordRequest = z.infer<typeof changePasswordSchema>;
export type DataExportRequest = z.infer<typeof dataExportSchema>;
export type DeleteAccountRequest = z.infer<typeof deleteAccountSchema>;
//# sourceMappingURL=profile.d.ts.map