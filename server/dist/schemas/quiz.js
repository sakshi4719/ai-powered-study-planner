"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.MOCK_QUESTION_TEMPLATES = exports.QuizFilterSchema = exports.QuizUpdateSchema = exports.QuizSessionSchema = exports.QuizGenerationRequestSchema = exports.QuizResultsSchema = exports.QuizAnswerSchema = exports.QuizSettingsSchema = exports.QuizQuestionSchema = void 0;
const zod_1 = require("zod");
// Quiz Question Schema
exports.QuizQuestionSchema = zod_1.z.object({
    id: zod_1.z.string(),
    text: zod_1.z.string().min(1, 'Question text is required'),
    options: zod_1.z.array(zod_1.z.string()).min(2, 'At least 2 options required').max(6, 'Maximum 6 options allowed'),
    correctIndex: zod_1.z.number().min(0).max(5),
    explanation: zod_1.z.string().min(1, 'Explanation is required'),
    difficulty: zod_1.z.enum(['easy', 'medium', 'hard']),
    topicId: zod_1.z.string(),
    timeLimit: zod_1.z.number().optional(),
});
// Quiz Settings Schema
exports.QuizSettingsSchema = zod_1.z.object({
    timeLimit: zod_1.z.number().optional(),
    shuffleQuestions: zod_1.z.boolean().default(false),
    shuffleOptions: zod_1.z.boolean().default(false),
    showExplanations: zod_1.z.boolean().default(true),
    allowRetry: zod_1.z.boolean().default(true),
    passingScore: zod_1.z.number().min(0).max(100).default(70),
});
// Quiz Answer Schema
exports.QuizAnswerSchema = zod_1.z.object({
    questionId: zod_1.z.string(),
    selectedIndex: zod_1.z.number(),
    timeSpent: zod_1.z.number(),
    isCorrect: zod_1.z.boolean(),
});
// Quiz Results Schema
exports.QuizResultsSchema = zod_1.z.object({
    score: zod_1.z.number().min(0).max(100),
    totalQuestions: zod_1.z.number(),
    correctAnswers: zod_1.z.number(),
    timeSpent: zod_1.z.number(),
    topicPerformance: zod_1.z.record(zod_1.z.string(), zod_1.z.number()),
    answers: zod_1.z.array(exports.QuizAnswerSchema),
    passed: zod_1.z.boolean(),
    completedAt: zod_1.z.string().datetime(),
});
// Quiz Generation Request Schema
exports.QuizGenerationRequestSchema = zod_1.z.object({
    topicIds: zod_1.z.array(zod_1.z.string()).min(1, 'At least one topic is required'),
    questionCount: zod_1.z.number().min(1).max(50).default(10),
    difficulty: zod_1.z.enum(['easy', 'medium', 'hard', 'mixed']).default('mixed'),
    timeLimit: zod_1.z.number().optional(),
    settings: exports.QuizSettingsSchema.optional(),
});
// Quiz Session Schema
exports.QuizSessionSchema = zod_1.z.object({
    quizId: zod_1.z.string(),
    answers: zod_1.z.array(exports.QuizAnswerSchema),
    timeSpent: zod_1.z.number(),
    completed: zod_1.z.boolean().default(false),
});
// Quiz Update Schema
exports.QuizUpdateSchema = zod_1.z.object({
    title: zod_1.z.string().optional(),
    settings: exports.QuizSettingsSchema.optional(),
});
// Quiz Filter Schema
exports.QuizFilterSchema = zod_1.z.object({
    topicIds: zod_1.z.array(zod_1.z.string()).optional(),
    difficulty: zod_1.z.enum(['easy', 'medium', 'hard']).optional(),
    completed: zod_1.z.boolean().optional(),
    dateFrom: zod_1.z.string().datetime().optional(),
    dateTo: zod_1.z.string().datetime().optional(),
    limit: zod_1.z.number().min(1).max(100).default(20),
    offset: zod_1.z.number().min(0).default(0),
});
// Mock question templates for development
exports.MOCK_QUESTION_TEMPLATES = {
    easy: [
        {
            template: "What is {concept}?",
            options: ["{correct_answer}", "{distractor1}", "{distractor2}", "{distractor3}"],
            explanation: "{concept} is {explanation}",
        },
        {
            template: "Which of the following best describes {concept}?",
            options: ["{correct_answer}", "{distractor1}", "{distractor2}", "{distractor3}"],
            explanation: "{concept} is best described as {explanation}",
        },
    ],
    medium: [
        {
            template: "How does {concept1} relate to {concept2}?",
            options: ["{correct_answer}", "{distractor1}", "{distractor2}", "{distractor3}"],
            explanation: "{concept1} relates to {concept2} because {explanation}",
        },
        {
            template: "What would happen if {scenario}?",
            options: ["{correct_answer}", "{distractor1}", "{distractor2}", "{distractor3}"],
            explanation: "If {scenario}, then {explanation}",
        },
    ],
    hard: [
        {
            template: "Analyze the relationship between {concept1}, {concept2}, and {concept3}. Which statement is most accurate?",
            options: ["{correct_answer}", "{distractor1}", "{distractor2}", "{distractor3}"],
            explanation: "The relationship between these concepts is {explanation}",
        },
        {
            template: "Given the constraints of {context}, what is the optimal approach to {problem}?",
            options: ["{correct_answer}", "{distractor1}", "{distractor2}", "{distractor3}"],
            explanation: "The optimal approach is {explanation}",
        },
    ],
};
//# sourceMappingURL=quiz.js.map