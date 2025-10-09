import { Request, Response } from 'express';
export declare class QuizController {
    /**
     * POST /api/quiz/generate
     * Generate a new quiz with ML integration
     */
    generateQuiz(req: Request, res: Response): Promise<Response<any, Record<string, any>> | undefined>;
    /**
     * GET /api/quiz/:quizId
     * Get quiz by ID
     */
    getQuiz(req: Request, res: Response): Promise<Response<any, Record<string, any>> | undefined>;
    /**
     * POST /api/quiz/:quizId/submit
     * Submit quiz answers and get results
     */
    submitQuiz(req: Request, res: Response): Promise<Response<any, Record<string, any>> | undefined>;
    /**
     * GET /api/quiz/history
     * Get user's quiz history with filtering and pagination
     */
    getQuizHistory(req: Request, res: Response): Promise<Response<any, Record<string, any>> | undefined>;
    /**
     * GET /api/quiz/analytics
     * Get quiz performance analytics
     */
    getQuizAnalytics(req: Request, res: Response): Promise<Response<any, Record<string, any>> | undefined>;
    /**
     * GET /api/quiz/recommendations
     * Get personalized quiz recommendations
     */
    getQuizRecommendations(req: Request, res: Response): Promise<Response<any, Record<string, any>> | undefined>;
    /**
     * PUT /api/quiz/:quizId
     * Update quiz settings
     */
    updateQuiz(req: Request, res: Response): Promise<Response<any, Record<string, any>> | undefined>;
    /**
     * DELETE /api/quiz/:quizId
     * Delete a quiz
     */
    deleteQuiz(req: Request, res: Response): Promise<Response<any, Record<string, any>> | undefined>;
}
export declare const quizController: QuizController;
//# sourceMappingURL=quizController.d.ts.map