"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.quizController = exports.QuizController = void 0;
const quizService_1 = require("../services/quizService");
const quiz_1 = require("../schemas/quiz");
const logger_1 = require("../utils/logger");
class QuizController {
    /**
     * POST /api/quiz/generate
     * Generate a new quiz with ML integration
     */
    async generateQuiz(req, res) {
        try {
            const userId = req.user?.id;
            if (!userId) {
                return res.status(401).json({
                    success: false,
                    error: { code: 'UNAUTHORIZED', message: 'User not authenticated' }
                });
            }
            const validatedData = quiz_1.QuizGenerationRequestSchema.parse(req.body);
            const quiz = await quizService_1.quizService.generateQuiz(userId, validatedData);
            res.status(201).json({
                success: true,
                data: quiz
            });
        }
        catch (error) {
            logger_1.logger.error('Failed to generate quiz', { error, userId: req.user?.id });
            if (error instanceof Error) {
                if (error.message.includes('No valid topics found')) {
                    return res.status(400).json({
                        success: false,
                        error: {
                            code: 'INVALID_TOPICS',
                            message: 'No valid topics found for quiz generation'
                        }
                    });
                }
            }
            res.status(500).json({
                success: false,
                error: {
                    code: 'QUIZ_GENERATION_FAILED',
                    message: 'Failed to generate quiz'
                }
            });
        }
    }
    /**
     * GET /api/quiz/:quizId
     * Get quiz by ID
     */
    async getQuiz(req, res) {
        try {
            const userId = req.user?.id;
            const { quizId } = req.params;
            if (!userId) {
                return res.status(401).json({
                    success: false,
                    error: { code: 'UNAUTHORIZED', message: 'User not authenticated' }
                });
            }
            const quiz = await quizService_1.quizService.getQuiz(userId, quizId);
            res.json({
                success: true,
                data: quiz
            });
        }
        catch (error) {
            logger_1.logger.error('Failed to get quiz', { error, userId: req.user?.id, quizId: req.params.quizId });
            if (error instanceof Error && error.message === 'Quiz not found') {
                return res.status(404).json({
                    success: false,
                    error: { code: 'QUIZ_NOT_FOUND', message: 'Quiz not found' }
                });
            }
            res.status(500).json({
                success: false,
                error: { code: 'QUIZ_FETCH_FAILED', message: 'Failed to fetch quiz' }
            });
        }
    }
    /**
     * POST /api/quiz/:quizId/submit
     * Submit quiz answers and get results
     */
    async submitQuiz(req, res) {
        try {
            const userId = req.user?.id;
            const { quizId } = req.params;
            if (!userId) {
                return res.status(401).json({
                    success: false,
                    error: { code: 'UNAUTHORIZED', message: 'User not authenticated' }
                });
            }
            const validatedData = quiz_1.QuizSessionSchema.parse(req.body);
            if (validatedData.quizId !== quizId) {
                return res.status(400).json({
                    success: false,
                    error: { code: 'QUIZ_ID_MISMATCH', message: 'Quiz ID mismatch' }
                });
            }
            const results = await quizService_1.quizService.submitQuiz(userId, quizId, validatedData.answers);
            res.json({
                success: true,
                data: results
            });
        }
        catch (error) {
            logger_1.logger.error('Failed to submit quiz', { error, userId: req.user?.id, quizId: req.params.quizId });
            if (error instanceof Error) {
                if (error.message === 'Quiz not found') {
                    return res.status(404).json({
                        success: false,
                        error: { code: 'QUIZ_NOT_FOUND', message: 'Quiz not found' }
                    });
                }
                if (error.message === 'Quiz already completed') {
                    return res.status(400).json({
                        success: false,
                        error: { code: 'QUIZ_ALREADY_COMPLETED', message: 'Quiz already completed' }
                    });
                }
            }
            res.status(500).json({
                success: false,
                error: { code: 'QUIZ_SUBMISSION_FAILED', message: 'Failed to submit quiz' }
            });
        }
    }
    /**
     * GET /api/quiz/history
     * Get user's quiz history with filtering and pagination
     */
    async getQuizHistory(req, res) {
        try {
            const userId = req.user?.id;
            if (!userId) {
                return res.status(401).json({
                    success: false,
                    error: { code: 'UNAUTHORIZED', message: 'User not authenticated' }
                });
            }
            const filter = quiz_1.QuizFilterSchema.parse(req.query);
            const history = await quizService_1.quizService.getQuizHistory(userId, filter);
            res.json({
                success: true,
                data: history
            });
        }
        catch (error) {
            logger_1.logger.error('Failed to get quiz history', { error, userId: req.user?.id });
            res.status(500).json({
                success: false,
                error: { code: 'QUIZ_HISTORY_FAILED', message: 'Failed to fetch quiz history' }
            });
        }
    }
    /**
     * GET /api/quiz/analytics
     * Get quiz performance analytics
     */
    async getQuizAnalytics(req, res) {
        try {
            const userId = req.user?.id;
            if (!userId) {
                return res.status(401).json({
                    success: false,
                    error: { code: 'UNAUTHORIZED', message: 'User not authenticated' }
                });
            }
            const topicIds = req.query.topicIds;
            const analytics = await quizService_1.quizService.getQuizAnalytics(userId, topicIds);
            res.json({
                success: true,
                data: analytics
            });
        }
        catch (error) {
            logger_1.logger.error('Failed to get quiz analytics', { error, userId: req.user?.id });
            res.status(500).json({
                success: false,
                error: { code: 'QUIZ_ANALYTICS_FAILED', message: 'Failed to fetch quiz analytics' }
            });
        }
    }
    /**
     * GET /api/quiz/recommendations
     * Get personalized quiz recommendations
     */
    async getQuizRecommendations(req, res) {
        try {
            const userId = req.user?.id;
            if (!userId) {
                return res.status(401).json({
                    success: false,
                    error: { code: 'UNAUTHORIZED', message: 'User not authenticated' }
                });
            }
            const recommendations = await quizService_1.quizService.getQuizRecommendations(userId);
            res.json({
                success: true,
                data: recommendations
            });
        }
        catch (error) {
            logger_1.logger.error('Failed to get quiz recommendations', { error, userId: req.user?.id });
            res.status(500).json({
                success: false,
                error: { code: 'QUIZ_RECOMMENDATIONS_FAILED', message: 'Failed to fetch quiz recommendations' }
            });
        }
    }
    /**
     * PUT /api/quiz/:quizId
     * Update quiz settings
     */
    async updateQuiz(req, res) {
        try {
            const userId = req.user?.id;
            const { quizId } = req.params;
            if (!userId) {
                return res.status(401).json({
                    success: false,
                    error: { code: 'UNAUTHORIZED', message: 'User not authenticated' }
                });
            }
            const validatedData = quiz_1.QuizUpdateSchema.parse(req.body);
            // Get existing quiz first to verify ownership
            const existingQuiz = await quizService_1.quizService.getQuiz(userId, quizId);
            // For now, we'll just return the existing quiz since the service doesn't have update method
            // This would need to be implemented in the service layer
            res.json({
                success: true,
                data: existingQuiz,
                message: 'Quiz update functionality to be implemented'
            });
        }
        catch (error) {
            logger_1.logger.error('Failed to update quiz', { error, userId: req.user?.id, quizId: req.params.quizId });
            if (error instanceof Error && error.message === 'Quiz not found') {
                return res.status(404).json({
                    success: false,
                    error: { code: 'QUIZ_NOT_FOUND', message: 'Quiz not found' }
                });
            }
            res.status(500).json({
                success: false,
                error: { code: 'QUIZ_UPDATE_FAILED', message: 'Failed to update quiz' }
            });
        }
    }
    /**
     * DELETE /api/quiz/:quizId
     * Delete a quiz
     */
    async deleteQuiz(req, res) {
        try {
            const userId = req.user?.id;
            const { quizId } = req.params;
            if (!userId) {
                return res.status(401).json({
                    success: false,
                    error: { code: 'UNAUTHORIZED', message: 'User not authenticated' }
                });
            }
            await quizService_1.quizService.deleteQuiz(userId, quizId);
            res.json({
                success: true,
                message: 'Quiz deleted successfully'
            });
        }
        catch (error) {
            logger_1.logger.error('Failed to delete quiz', { error, userId: req.user?.id, quizId: req.params.quizId });
            if (error instanceof Error && error.message === 'Quiz not found') {
                return res.status(404).json({
                    success: false,
                    error: { code: 'QUIZ_NOT_FOUND', message: 'Quiz not found' }
                });
            }
            res.status(500).json({
                success: false,
                error: { code: 'QUIZ_DELETE_FAILED', message: 'Failed to delete quiz' }
            });
        }
    }
}
exports.QuizController = QuizController;
exports.quizController = new QuizController();
//# sourceMappingURL=quizController.js.map