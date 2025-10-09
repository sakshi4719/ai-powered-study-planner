import { Request, Response } from 'express';
/**
 * Register a new user
 */
export declare function register(req: Request, res: Response): Promise<Response<any, Record<string, any>> | undefined>;
/**
 * Login user
 */
export declare function login(req: Request, res: Response): Promise<Response<any, Record<string, any>> | undefined>;
/**
 * Refresh access token
 */
export declare function refreshToken(req: Request, res: Response): Promise<Response<any, Record<string, any>> | undefined>;
/**
 * Verify email address
 */
export declare function verifyEmail(req: Request, res: Response): Promise<Response<any, Record<string, any>> | undefined>;
/**
 * Send password reset email
 */
export declare function forgotPassword(req: Request, res: Response): Promise<Response<any, Record<string, any>> | undefined>;
/**
 * Reset password
 */
export declare function resetPassword(req: Request, res: Response): Promise<Response<any, Record<string, any>> | undefined>;
/**
 * Get current user profile
 */
export declare function getProfile(req: Request, res: Response): Promise<Response<any, Record<string, any>> | undefined>;
//# sourceMappingURL=authController.d.ts.map