import { Request, Response } from 'express';
/**
 * Get comprehensive dashboard data
 */
export declare const getDashboard: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
/**
 * Get recent activity feed
 */
export declare const getActivity: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
/**
 * Get user notifications
 */
export declare const getNotifications: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
/**
 * Create a new notification
 */
export declare const createNotification: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
/**
 * Mark notifications as read
 */
export declare const markNotificationsRead: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
/**
 * Get quick actions for the user
 */
export declare const getQuickActions: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
/**
 * Get dashboard summary (lightweight version)
 */
export declare const getDashboardSummary: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
//# sourceMappingURL=dashboardController.d.ts.map