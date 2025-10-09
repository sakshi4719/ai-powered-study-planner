"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.importCurriculum = importCurriculum;
exports.getAllSubjects = getAllSubjects;
exports.getSubjectById = getSubjectById;
exports.enrollInSubject = enrollInSubject;
exports.getUserSubjects = getUserSubjects;
exports.updateProgress = updateProgress;
exports.searchSubjects = searchSubjects;
const curriculumService_1 = require("../services/curriculumService");
const curriculum_1 = require("../schemas/curriculum");
const zod_1 = require("zod");
const curriculumService = new curriculumService_1.CurriculumService();
/**
 * Handle validation errors
 */
function handleValidationError(error, res) {
    const errors = error.errors.map(err => ({
        field: err.path.join('.'),
        message: err.message
    }));
    return res.status(400).json({
        success: false,
        error: {
            code: 'VALIDATION_ERROR',
            message: 'Invalid input data',
            details: errors,
            timestamp: new Date().toISOString(),
            requestId: res.locals.requestId || 'unknown'
        }
    });
}
/**
 * Handle service errors
 */
function handleServiceError(error, res) {
    const statusCode = error.message.includes('not found') ? 404 :
        error.message.includes('already enrolled') ? 409 :
            error.message.includes('already exists') ? 409 :
                500;
    const errorCode = error.message.includes('not found') ? 'NOT_FOUND' :
        error.message.includes('already enrolled') ? 'ALREADY_ENROLLED' :
            error.message.includes('already exists') ? 'ALREADY_EXISTS' :
                'INTERNAL_ERROR';
    return res.status(statusCode).json({
        success: false,
        error: {
            code: errorCode,
            message: error.message,
            timestamp: new Date().toISOString(),
            requestId: res.locals.requestId || 'unknown'
        }
    });
}
/**
 * Import curriculum from PDF data
 */
async function importCurriculum(req, res) {
    try {
        const validatedData = curriculum_1.curriculumImportSchema.parse(req.body);
        const subject = await curriculumService.importCurriculum(validatedData);
        res.status(201).json({
            success: true,
            data: { subject },
            message: 'Curriculum imported successfully'
        });
    }
    catch (error) {
        if (error instanceof zod_1.z.ZodError) {
            return handleValidationError(error, res);
        }
        return handleServiceError(error, res);
    }
}
/**
 * Get all subjects
 */
async function getAllSubjects(req, res) {
    try {
        const subjects = await curriculumService.getAllSubjects();
        res.json({
            success: true,
            data: { subjects }
        });
    }
    catch (error) {
        return handleServiceError(error, res);
    }
}
/**
 * Get subject by ID
 */
async function getSubjectById(req, res) {
    try {
        const { subjectId } = req.params;
        const subject = await curriculumService.getSubjectById(subjectId);
        res.json({
            success: true,
            data: { subject }
        });
    }
    catch (error) {
        return handleServiceError(error, res);
    }
}
/**
 * Enroll user in subject
 */
async function enrollInSubject(req, res) {
    try {
        if (!req.user) {
            return res.status(401).json({
                success: false,
                error: {
                    code: 'UNAUTHORIZED',
                    message: 'Authentication required',
                    timestamp: new Date().toISOString(),
                    requestId: res.locals.requestId || 'unknown'
                }
            });
        }
        const validatedData = curriculum_1.enrollmentSchema.parse(req.body);
        const enrollment = await curriculumService.enrollUserInSubject(req.user.userId, validatedData.subjectId);
        res.status(201).json({
            success: true,
            data: { enrollment },
            message: 'Successfully enrolled in subject'
        });
    }
    catch (error) {
        if (error instanceof zod_1.z.ZodError) {
            return handleValidationError(error, res);
        }
        return handleServiceError(error, res);
    }
}
/**
 * Get user's enrolled subjects
 */
async function getUserSubjects(req, res) {
    try {
        if (!req.user) {
            return res.status(401).json({
                success: false,
                error: {
                    code: 'UNAUTHORIZED',
                    message: 'Authentication required',
                    timestamp: new Date().toISOString(),
                    requestId: res.locals.requestId || 'unknown'
                }
            });
        }
        const userSubjects = await curriculumService.getUserSubjects(req.user.userId);
        res.json({
            success: true,
            data: { userSubjects }
        });
    }
    catch (error) {
        return handleServiceError(error, res);
    }
}
/**
 * Update user progress in subject
 */
async function updateProgress(req, res) {
    try {
        if (!req.user) {
            return res.status(401).json({
                success: false,
                error: {
                    code: 'UNAUTHORIZED',
                    message: 'Authentication required',
                    timestamp: new Date().toISOString(),
                    requestId: res.locals.requestId || 'unknown'
                }
            });
        }
        const { subjectId } = req.params;
        const validatedData = curriculum_1.progressUpdateSchema.parse(req.body);
        const updatedProgress = await curriculumService.updateUserProgress(req.user.userId, subjectId, validatedData.progress, validatedData.currentModule, validatedData.currentSubmodule);
        res.json({
            success: true,
            data: { progress: updatedProgress },
            message: 'Progress updated successfully'
        });
    }
    catch (error) {
        if (error instanceof zod_1.z.ZodError) {
            return handleValidationError(error, res);
        }
        return handleServiceError(error, res);
    }
}
/**
 * Search subjects
 */
async function searchSubjects(req, res) {
    try {
        const validatedData = curriculum_1.searchSchema.parse(req.query);
        const subjects = await curriculumService.searchSubjects(validatedData.query);
        res.json({
            success: true,
            data: {
                subjects,
                total: subjects.length,
                query: validatedData.query
            }
        });
    }
    catch (error) {
        if (error instanceof zod_1.z.ZodError) {
            return handleValidationError(error, res);
        }
        return handleServiceError(error, res);
    }
}
//# sourceMappingURL=curriculumController.js.map