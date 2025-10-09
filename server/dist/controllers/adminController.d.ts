import { Request, Response } from 'express';
export declare const adminController: {
    /**
     * Get comprehensive system health status
     * GET /api/admin/health
     */
    getSystemHealth(req: Request, res: Response): Promise<void>;
    /**
     * Get job queue monitoring information
     * GET /api/admin/jobs
     */
    getJobQueueStatus(req: Request, res: Response): Promise<void>;
    /**
     * Load mock data for development
     * POST /api/admin/mock/load
     */
    loadMockData(req: Request, res: Response): Promise<void>;
    /**
     * Get system metrics and performance data
     * GET /api/admin/metrics
     */
    getSystemMetrics(req: Request, res: Response): Promise<void>;
};
//# sourceMappingURL=adminController.d.ts.map