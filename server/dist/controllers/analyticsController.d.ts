import { Request, Response } from 'express';
/**
 * Record an analytics event
 */
export declare const recordEvent: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
/**
 * Get analytics events with filtering and pagination
 */
export declare const getAnalytics: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
/**
 * Get comprehensive progress metrics
 */
export declare const getProgressMetrics: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
/**
 * Get analytics insights and recommendations
 */
export declare const getInsights: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
/**
 * Export analytics data
 */
export declare const exportAnalytics: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
/**
 * Get dashboard summary data
 */
export declare const getDashboardSummary: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
/**
 * Record bulk analytics events (for batch processing)
 */
export declare const recordBulkEvents: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
//# sourceMappingURL=analyticsController.d.ts.map