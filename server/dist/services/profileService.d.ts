import { UpdateProfileRequest, ChangePasswordRequest, DataExportRequest, DeleteAccountRequest, UserPreferences } from '../schemas/profile';
export declare class ProfileService {
    /**
     * Get user profile information
     */
    getProfile(userId: string): Promise<{
        preferences: UserPreferences;
        name: string;
        email: string;
        id: string;
        emailVerified: boolean;
        createdAt: Date;
        updatedAt: Date;
    }>;
    /**
     * Update user profile information
     */
    updateProfile(userId: string, data: UpdateProfileRequest): Promise<{
        preferences: UserPreferences;
        name: string;
        email: string;
        id: string;
        emailVerified: boolean;
        updatedAt: Date;
    }>;
    /**
     * Change user password
     */
    changePassword(userId: string, data: ChangePasswordRequest): Promise<{
        success: boolean;
    }>;
    /**
     * Export user data for GDPR compliance
     */
    exportUserData(userId: string, options: DataExportRequest): Promise<any>;
    /**
     * Delete user account and all associated data
     */
    deleteAccount(userId: string, data: DeleteAccountRequest): Promise<{
        success: boolean;
    }>;
    /**
     * Get user statistics for profile display
     */
    getUserStats(userId: string): Promise<{
        topicsCount: number;
        studyPlansCount: number;
        completedQuizzesCount: number;
        totalStudyTimeMinutes: number;
        averageQuizScore: number;
    }>;
}
export declare const profileService: ProfileService;
//# sourceMappingURL=profileService.d.ts.map