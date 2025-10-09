import { Request, Response } from 'express';
import { AuthenticatedRequest } from '../middleware/auth';
export declare class AnalysisController {
    /**
     * POST /api/analyze
     * Analyze uploaded file content using ML service
     */
    analyzeFile(req: AuthenticatedRequest, res: Response): Promise<void>;
    /**
     * GET /api/jobs/:jobId
     * Get status of analysis job
     */
    getJobStatus(req: Request, res: Response): Promise<void>;
    /**
     * POST /api/ml/callback
     * Handle ML service callbacks for async jobs
     */
    handleMLCallback(req: Request, res: Response): Promise<void>;
    /**
     * GET /api/ml/health
     * Check ML service health status
     */
    getMLHealth(req: Request, res: Response): Promise<void>;
    private storeAnalysisResults;
}
export declare const analysisController: AnalysisController;
//# sourceMappingURL=analysisController.d.ts.map