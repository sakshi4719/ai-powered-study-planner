import { Request, Response } from 'express';
export declare class StudyPlanController {
    /**
     * Generate a new study plan
     * POST /api/plan/generate
     */
    generateStudyPlan(req: Request, res: Response): Promise<Response<any, Record<string, any>> | undefined>;
    /**
     * Get study plan by ID
     * GET /api/plan/:planId
     */
    getStudyPlan(req: Request, res: Response): Promise<Response<any, Record<string, any>> | undefined>;
    /**
     * Get all study plans for user
     * GET /api/plan
     */
    getUserStudyPlans(req: Request, res: Response): Promise<Response<any, Record<string, any>> | undefined>;
    /**
     * Complete a task in a study plan
     * POST /api/plan/:planId/completeTask
     */
    completeTask(req: Request, res: Response): Promise<Response<any, Record<string, any>> | undefined>;
    /**
     * Update a task in a study plan
     * PUT /api/plan/:planId/task
     */
    updateTask(req: Request, res: Response): Promise<Response<any, Record<string, any>> | undefined>;
    /**
     * Update study plan details
     * PUT /api/plan/:planId
     */
    updateStudyPlan(req: Request, res: Response): Promise<Response<any, Record<string, any>> | undefined>;
    /**
     * Export study plan in various formats
     * GET /api/plan/:planId/export
     */
    exportStudyPlan(req: Request, res: Response): Promise<Response<any, Record<string, any>> | undefined>;
    /**
     * Delete a study plan
     * DELETE /api/plan/:planId
     */
    deleteStudyPlan(req: Request, res: Response): Promise<Response<any, Record<string, any>> | undefined>;
}
export declare const studyPlanController: StudyPlanController;
//# sourceMappingURL=studyPlanController.d.ts.map