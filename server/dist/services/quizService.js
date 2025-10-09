"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.quizService = exports.QuizService = void 0;
const client_1 = require("@prisma/client");
const quiz_1 = require("../schemas/quiz");
const mlService_1 = require("./mlService");
const logger_1 = require("../utils/logger");
const prisma = new client_1.PrismaClient();
class QuizService {
    /**
     * Generate a new quiz with questions from ML API or mock data
     */
    async generateQuiz(userId, request) {
        try {
            logger_1.logger.info('Generating quiz', { userId, request });
            // Get topics for context
            const topics = await prisma.topic.findMany({
                where: {
                    userId,
                    id: { in: request.topicIds }
                }
            });
            if (topics.length === 0) {
                throw new Error('No valid topics found for quiz generation');
            }
            let questions;
            // Try ML API first, fall back to mock if needed
            try {
                if (process.env.ML_MOCK_MODE === 'true') {
                    questions = await this.generateMockQuestions(topics, request);
                }
                else {
                    questions = await this.generateQuestionsFromML(topics, request);
                }
            }
            catch (mlError) {
                logger_1.logger.warn('ML API failed, falling back to mock questions', { error: mlError });
                questions = await this.generateMockQuestions(topics, request);
            }
            // Create quiz in database
            const quiz = await prisma.quiz.create({
                data: {
                    userId,
                    title: `Quiz: ${topics.map(t => t.title).join(', ')}`,
                    topicIds: request.topicIds,
                    questions: questions,
                    settings: request.settings || {},
                    createdAt: new Date(),
                }
            });
            logger_1.logger.info('Quiz generated successfully', { quizId: quiz.id, questionCount: questions.length });
            return {
                id: quiz.id,
                title: quiz.title,
                questions: questions,
                settings: quiz.settings,
                topicIds: quiz.topicIds,
                createdAt: quiz.createdAt,
            };
        }
        catch (error) {
            logger_1.logger.error('Failed to generate quiz', { error, userId, request });
            throw error;
        }
    }
    /**
     * Generate questions using ML API
     */
    async generateQuestionsFromML(topics, request) {
        const mlRequest = {
            topicIds: topics.map(topic => topic.id),
            questionCount: request.questionCount,
            difficulty: request.difficulty === 'mixed' ? 'medium' : request.difficulty,
            questionTypes: ['multiple_choice'],
        };
        const response = await mlService_1.mlService.generateQuiz(mlRequest);
        return response.questions.map((q, index) => ({
            id: `q_${Date.now()}_${index}`,
            text: q.text,
            options: q.options,
            correctIndex: q.correctIndex,
            explanation: q.explanation,
            difficulty: q.difficulty || 'medium',
            topicId: q.topicId || topics[0].id,
            timeLimit: request.timeLimit,
        }));
    }
    /**
     * Generate mock questions for development/testing
     */
    async generateMockQuestions(topics, request) {
        const questions = [];
        const difficulties = request.difficulty === 'mixed'
            ? ['easy', 'medium', 'hard']
            : [request.difficulty];
        for (let i = 0; i < request.questionCount; i++) {
            const topic = topics[i % topics.length];
            const difficulty = difficulties[i % difficulties.length];
            const templates = quiz_1.MOCK_QUESTION_TEMPLATES[difficulty];
            const template = templates[Math.floor(Math.random() * templates.length)];
            // Generate mock question based on topic
            const subtopics = Array.isArray(topic.subtopics) ? topic.subtopics : [];
            const concept = subtopics.length > 0 ? subtopics[0] : topic.title;
            questions.push({
                id: `mock_q_${Date.now()}_${i}`,
                text: template.template.replace('{concept}', concept),
                options: this.generateMockOptions(topic, template.options),
                correctIndex: 0,
                explanation: template.explanation.replace('{concept}', concept).replace('{explanation}', topic.description || 'This is the correct answer based on the topic content.'),
                difficulty,
                topicId: topic.id,
                timeLimit: request.timeLimit,
            });
        }
        return questions;
    }
    /**
     * Generate mock answer options
     */
    generateMockOptions(topic, optionTemplates) {
        const subtopics = Array.isArray(topic.subtopics) ? topic.subtopics : [];
        const concept = subtopics.length > 0 ? subtopics[0] : topic.title;
        return optionTemplates.map((template, index) => {
            if (index === 0) {
                // Correct answer
                return template.replace('{correct_answer}', topic.description || `The correct definition of ${concept}`);
            }
            else {
                // Distractors
                return template.replace(`{distractor${index}}`, `Incorrect option ${index} for ${concept}`);
            }
        });
    }
    /**
     * Submit quiz answers and calculate results
     */
    async submitQuiz(userId, quizId, answers) {
        try {
            const quiz = await prisma.quiz.findFirst({
                where: { id: quizId, userId }
            });
            if (!quiz) {
                throw new Error('Quiz not found');
            }
            if (quiz.completedAt) {
                throw new Error('Quiz already completed');
            }
            const questions = quiz.questions;
            const results = this.calculateResults(questions, answers);
            // Update quiz with results
            await prisma.quiz.update({
                where: { id: quizId },
                data: {
                    results: results,
                    completedAt: new Date(),
                }
            });
            // Record analytics event
            await prisma.analyticsEvent.create({
                data: {
                    userId,
                    eventType: 'quiz_completed',
                    eventData: {
                        quizId,
                        score: results.score,
                        topicIds: quiz.topicIds,
                        timeSpent: results.timeSpent,
                    }
                }
            });
            logger_1.logger.info('Quiz submitted successfully', { quizId, userId, score: results.score });
            return results;
        }
        catch (error) {
            logger_1.logger.error('Failed to submit quiz', { error, userId, quizId });
            throw error;
        }
    }
    /**
     * Calculate quiz results and performance metrics
     */
    calculateResults(questions, answers) {
        const totalQuestions = questions.length;
        let correctAnswers = 0;
        let totalTimeSpent = 0;
        const topicPerformance = {};
        // Process each answer
        const processedAnswers = answers.map(answer => {
            const question = questions.find(q => q.id === answer.questionId);
            if (!question) {
                return { ...answer, isCorrect: false };
            }
            const isCorrect = answer.selectedIndex === question.correctIndex;
            if (isCorrect) {
                correctAnswers++;
            }
            totalTimeSpent += answer.timeSpent;
            // Track topic performance
            if (!topicPerformance[question.topicId]) {
                topicPerformance[question.topicId] = 0;
            }
            topicPerformance[question.topicId] += isCorrect ? 1 : 0;
            return { ...answer, isCorrect };
        });
        // Calculate topic performance percentages
        const topicQuestionCounts = {};
        questions.forEach(q => {
            topicQuestionCounts[q.topicId] = (topicQuestionCounts[q.topicId] || 0) + 1;
        });
        Object.keys(topicPerformance).forEach(topicId => {
            const correct = topicPerformance[topicId];
            const total = topicQuestionCounts[topicId];
            topicPerformance[topicId] = Math.round((correct / total) * 100);
        });
        const score = Math.round((correctAnswers / totalQuestions) * 100);
        return {
            score,
            totalQuestions,
            correctAnswers,
            timeSpent: totalTimeSpent,
            topicPerformance,
            answers: processedAnswers,
            passed: score >= 70, // Default passing score
            completedAt: new Date().toISOString(),
        };
    }
    /**
     * Get quiz by ID
     */
    async getQuiz(userId, quizId) {
        const quiz = await prisma.quiz.findFirst({
            where: { id: quizId, userId }
        });
        if (!quiz) {
            throw new Error('Quiz not found');
        }
        return {
            id: quiz.id,
            title: quiz.title,
            questions: quiz.questions,
            settings: quiz.settings,
            results: quiz.results,
            topicIds: quiz.topicIds,
            createdAt: quiz.createdAt,
            completedAt: quiz.completedAt,
        };
    }
    /**
     * Get user's quiz history with filtering
     */
    async getQuizHistory(userId, filter) {
        const where = { userId };
        if (filter.completed !== undefined) {
            where.completedAt = filter.completed ? { not: null } : null;
        }
        if (filter.dateFrom || filter.dateTo) {
            where.createdAt = {};
            if (filter.dateFrom) {
                where.createdAt.gte = new Date(filter.dateFrom);
            }
            if (filter.dateTo) {
                where.createdAt.lte = new Date(filter.dateTo);
            }
        }
        const quizzes = await prisma.quiz.findMany({
            where,
            orderBy: { createdAt: 'desc' },
            skip: filter.offset,
            take: filter.limit,
        });
        const total = await prisma.quiz.count({ where });
        return {
            quizzes: quizzes.map(quiz => ({
                id: quiz.id,
                title: quiz.title,
                topicIds: quiz.topicIds,
                settings: quiz.settings,
                results: quiz.results,
                createdAt: quiz.createdAt,
                completedAt: quiz.completedAt,
                questionCount: quiz.questions.length,
            })),
            total,
            hasMore: filter.offset + filter.limit < total,
        };
    }
    /**
     * Get quiz performance analytics
     */
    async getQuizAnalytics(userId, topicIds) {
        const where = { userId, completedAt: { not: null } };
        if (topicIds && topicIds.length > 0) {
            where.topicIds = { hasSome: topicIds };
        }
        const completedQuizzes = await prisma.quiz.findMany({
            where,
            orderBy: { completedAt: 'desc' },
        });
        if (completedQuizzes.length === 0) {
            return {
                totalQuizzes: 0,
                averageScore: 0,
                totalTimeSpent: 0,
                topicPerformance: {},
                recentScores: [],
                difficultyBreakdown: { easy: 0, medium: 0, hard: 0 },
            };
        }
        const results = completedQuizzes.map(q => q.results);
        const totalQuizzes = results.length;
        const averageScore = Math.round(results.reduce((sum, r) => sum + r.score, 0) / totalQuizzes);
        const totalTimeSpent = results.reduce((sum, r) => sum + r.timeSpent, 0);
        // Aggregate topic performance
        const topicPerformance = {};
        results.forEach(result => {
            Object.entries(result.topicPerformance).forEach(([topicId, score]) => {
                if (!topicPerformance[topicId]) {
                    topicPerformance[topicId] = { total: 0, correct: 0 };
                }
                topicPerformance[topicId].total += 1;
                topicPerformance[topicId].correct += score / 100;
            });
        });
        const aggregatedTopicPerformance = {};
        Object.entries(topicPerformance).forEach(([topicId, data]) => {
            aggregatedTopicPerformance[topicId] = Math.round((data.correct / data.total) * 100);
        });
        return {
            totalQuizzes,
            averageScore,
            totalTimeSpent,
            topicPerformance: aggregatedTopicPerformance,
            recentScores: results.slice(0, 10).map(r => r.score),
            difficultyBreakdown: { easy: 0, medium: 0, hard: 0 }, // Would need to track this in questions
        };
    }
    /**
     * Delete a quiz
     */
    async deleteQuiz(userId, quizId) {
        const quiz = await prisma.quiz.findFirst({
            where: { id: quizId, userId }
        });
        if (!quiz) {
            throw new Error('Quiz not found');
        }
        await prisma.quiz.delete({
            where: { id: quizId }
        });
        logger_1.logger.info('Quiz deleted', { quizId, userId });
    }
    /**
     * Get quiz recommendations based on user performance
     */
    async getQuizRecommendations(userId) {
        // Get user's topics with low mastery levels
        const weakTopics = await prisma.topic.findMany({
            where: {
                userId,
                masteryLevel: { lt: 0.7 }
            },
            orderBy: { masteryLevel: 'asc' },
            take: 5,
        });
        // Get recent quiz performance
        const recentQuizzes = await prisma.quiz.findMany({
            where: {
                userId,
                completedAt: { not: null },
                createdAt: { gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) } // Last 7 days
            },
            orderBy: { completedAt: 'desc' },
            take: 5,
        });
        const recommendations = [];
        // Recommend quizzes for weak topics
        if (weakTopics.length > 0) {
            recommendations.push({
                type: 'weak_topics',
                title: 'Practice Weak Areas',
                description: 'Focus on topics where you need improvement',
                topicIds: weakTopics.map(t => t.id),
                difficulty: 'easy',
                questionCount: 10,
            });
        }
        // Recommend mixed difficulty if user is doing well
        const recentResults = recentQuizzes.map(q => q.results).filter(Boolean);
        const averageRecentScore = recentResults.length > 0
            ? recentResults.reduce((sum, r) => sum + r.score, 0) / recentResults.length
            : 0;
        if (averageRecentScore > 80) {
            const allTopics = await prisma.topic.findMany({
                where: { userId },
                take: 3,
            });
            recommendations.push({
                type: 'challenge',
                title: 'Challenge Yourself',
                description: 'Try harder questions to test your knowledge',
                topicIds: allTopics.map(t => t.id),
                difficulty: 'hard',
                questionCount: 15,
            });
        }
        return recommendations;
    }
}
exports.QuizService = QuizService;
exports.quizService = new QuizService();
//# sourceMappingURL=quizService.js.map