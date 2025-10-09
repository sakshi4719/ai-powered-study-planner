import { Response } from 'express';
import { AuthenticatedRequest } from '../middleware/auth';
export declare class ProfileController {
    /**
     * GET /api/profile
     * Get user profile information
     */
    getProfile(req: AuthenticatedRequest, res: Response): Promise<void>;
    /**
     * PUT /api/profile
     * Update user profile information
     */
    updateProfile(req: AuthenticatedRequest, res: Response): Promise<Response<any, Record<string, any>> | undefined>;
    /**
     * POST /api/profile/change-password
     * Change user password
     */
    changePassword(req: AuthenticatedRequest, res: Response): Promise<Response<any, Record<string, any>> | undefined>;
    /**
     * POST /api/profile/export
     * Export user data for GDPR compliance
     */
    exportData(req: AuthenticatedRequest, res: Response): Promise<void>;
    /**
     * DELETE /api/profile/account
     * Delete user account and all associated data
     */
    deleteAccount(req: AuthenticatedRequest, res: Response): Promise<Response<any, Record<string, any>> | undefined>;
    /**
     * GET /api/profile/stats
     * Get user statistics for profile display
     */
    getStats(req: AuthenticatedRequest, res: Response): Promise<void>;
    /**
     * Helper method to convert data to CSV format
     */
    private convertToCSV;
}
export declare const profileController: ProfileController;
//# sourceMappingURL=profileController.d.ts.map