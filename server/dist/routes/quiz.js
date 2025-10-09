"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const quizController_1 = require("../controllers/quizController");
const auth_1 = require("../middleware/auth");
const router = (0, express_1.Router)();
// Apply authentication middleware to all quiz routes
router.use(auth_1.authenticateToken);
/**
 * POST /api/quiz/generate
 * Generate a new quiz with ML integration
 */
router.post('/generate', quizController_1.quizController.generateQuiz.bind(quizController_1.quizController));
/**
 * GET /api/quiz/history
 * Get user's quiz history with filtering and pagination
 */
router.get('/history', quizController_1.quizController.getQuizHistory.bind(quizController_1.quizController));
/**
 * GET /api/quiz/analytics
 * Get quiz performance analytics
 */
router.get('/analytics', quizController_1.quizController.getQuizAnalytics.bind(quizController_1.quizController));
/**
 * GET /api/quiz/recommendations
 * Get personalized quiz recommendations
 */
router.get('/recommendations', quizController_1.quizController.getQuizRecommendations.bind(quizController_1.quizController));
/**
 * GET /api/quiz/:quizId
 * Get quiz by ID
 */
router.get('/:quizId', quizController_1.quizController.getQuiz.bind(quizController_1.quizController));
/**
 * POST /api/quiz/:quizId/submit
 * Submit quiz answers and get results
 */
router.post('/:quizId/submit', quizController_1.quizController.submitQuiz.bind(quizController_1.quizController));
/**
 * PUT /api/quiz/:quizId
 * Update quiz settings
 */
router.put('/:quizId', quizController_1.quizController.updateQuiz.bind(quizController_1.quizController));
/**
 * DELETE /api/quiz/:quizId
 * Delete a quiz
 */
router.delete('/:quizId', quizController_1.quizController.deleteQuiz.bind(quizController_1.quizController));
exports.default = router;
//# sourceMappingURL=quiz.js.map