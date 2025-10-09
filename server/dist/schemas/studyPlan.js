"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.planQuerySchema = exports.exportPlanSchema = exports.updateTaskSchema = exports.completeTaskSchema = exports.updateStudyPlanSchema = exports.generateStudyPlanSchema = void 0;
const joi_1 = __importDefault(require("joi"));
// Study Plan Generation Request Schema
exports.generateStudyPlanSchema = joi_1.default.object({
    name: joi_1.default.string().min(1).max(255).required(),
    examDate: joi_1.default.date().iso().optional(),
    dailyStudyMinutes: joi_1.default.number().integer().min(15).max(480).required(),
    startDate: joi_1.default.date().iso().optional(),
    topicIds: joi_1.default.array().items(joi_1.default.string()).min(1).required(),
    preferences: joi_1.default.object({
        studyDaysPerWeek: joi_1.default.number().integer().min(1).max(7).default(7),
        breakDuration: joi_1.default.number().integer().min(5).max(60).default(15),
        sessionDuration: joi_1.default.number().integer().min(25).max(120).default(45),
        prioritizeWeakTopics: joi_1.default.boolean().default(true),
        includeReviewSessions: joi_1.default.boolean().default(true),
    }).default({}),
});
// Study Plan Update Schema
exports.updateStudyPlanSchema = joi_1.default.object({
    name: joi_1.default.string().min(1).max(255).optional(),
    examDate: joi_1.default.date().iso().optional(),
    settings: joi_1.default.object().optional(),
});
// Complete Task Schema
exports.completeTaskSchema = joi_1.default.object({
    taskId: joi_1.default.string().required(),
    actualMinutes: joi_1.default.number().integer().min(0).optional(),
    notes: joi_1.default.string().max(1000).optional(),
    difficulty: joi_1.default.string().valid('easy', 'medium', 'hard').optional(),
});
// Task Update Schema
exports.updateTaskSchema = joi_1.default.object({
    taskId: joi_1.default.string().required(),
    status: joi_1.default.string().valid('pending', 'in_progress', 'completed', 'skipped').optional(),
    estimatedMinutes: joi_1.default.number().integer().min(1).optional(),
    actualMinutes: joi_1.default.number().integer().min(0).optional(),
    notes: joi_1.default.string().max(1000).optional(),
});
// Plan Export Schema
exports.exportPlanSchema = joi_1.default.object({
    format: joi_1.default.string().valid('json', 'ical', 'csv').required(),
    dateRange: joi_1.default.object({
        startDate: joi_1.default.date().iso().required(),
        endDate: joi_1.default.date().iso().required(),
    }).optional(),
});
// Plan Query Schema
exports.planQuerySchema = joi_1.default.object({
    page: joi_1.default.number().integer().min(1).default(1),
    limit: joi_1.default.number().integer().min(1).max(100).default(20),
    sortBy: joi_1.default.string().valid('createdAt', 'updatedAt', 'name', 'examDate').default('updatedAt'),
    sortOrder: joi_1.default.string().valid('asc', 'desc').default('desc'),
    status: joi_1.default.string().valid('active', 'completed', 'archived').optional(),
});
//# sourceMappingURL=studyPlan.js.map