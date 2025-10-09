"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.studyPlanController = exports.StudyPlanController = void 0;
const studyPlanService_1 = require("../services/studyPlanService");
const studyPlan_1 = require("../schemas/studyPlan");
const logger_1 = require("../utils/logger");
class StudyPlanController {
    /**
     * Generate a new study plan
     * POST /api/plan/generate
     */
    async generateStudyPlan(req, res) {
        try {
            const userId = req.user?.id;
            if (!userId) {
                return res.status(401).json({
                    success: false,
                    error: { code: 'UNAUTHORIZED', message: 'User not authenticated' }
                });
            }
            const { error, value } = studyPlan_1.generateStudyPlanSchema.validate(req.body);
            if (error) {
                return res.status(400).json({
                    success: false,
                    error: {
                        code: 'VALIDATION_ERROR',
                        message: 'Invalid request data',
                        details: error.details.map((d) => ({ field: d.path.join('.'), message: d.message }))
                    }
                });
            }
            const studyPlan = await studyPlanService_1.studyPlanService.generateStudyPlan(userId, value);
            logger_1.logger.info('Study plan generated', {
                userId,
                planId: studyPlan.id,
                totalMinutes: studyPlan.totalMinutes,
                topicCount: value.topicIds.length,
            });
            res.status(201).json({
                success: true,
                data: studyPlan,
            });
        }
        catch (error) {
            logger_1.logger.error('Error generating study plan', { error, userId: req.user?.id });
            res.status(500).json({
                success: false,
                error: {
                    code: 'GENERATION_ERROR',
                    message: error instanceof Error ? error.message : 'Failed to generate study plan'
                }
            });
        }
    }
    /**
     * Get study plan by ID
     * GET /api/plan/:planId
     */
    async getStudyPlan(req, res) {
        try {
            const userId = req.user?.id;
            const { planId } = req.params;
            if (!userId) {
                return res.status(401).json({
                    success: false,
                    error: { code: 'UNAUTHORIZED', message: 'User not authenticated' }
                });
            }
            const studyPlan = await studyPlanService_1.studyPlanService.getStudyPlan(userId, planId);
            res.json({
                success: true,
                data: studyPlan,
            });
        }
        catch (error) {
            logger_1.logger.error('Error fetching study plan', { error, planId: req.params.planId, userId: req.user?.id });
            if (error instanceof Error && error.message === 'Study plan not found') {
                return res.status(404).json({
                    success: false,
                    error: { code: 'NOT_FOUND', message: 'Study plan not found' }
                });
            }
            res.status(500).json({
                success: false,
                error: {
                    code: 'FETCH_ERROR',
                    message: 'Failed to fetch study plan'
                }
            });
        }
    }
    /**
     * Get all study plans for user
     * GET /api/plan
     */
    async getUserStudyPlans(req, res) {
        try {
            const userId = req.user?.id;
            if (!userId) {
                return res.status(401).json({
                    success: false,
                    error: { code: 'UNAUTHORIZED', message: 'User not authenticated' }
                });
            }
            const { error, value } = studyPlan_1.planQuerySchema.validate(req.query);
            if (error) {
                return res.status(400).json({
                    success: false,
                    error: {
                        code: 'VALIDATION_ERROR',
                        message: 'Invalid query parameters',
                        details: error.details.map((d) => ({ field: d.path.join('.'), message: d.message }))
                    }
                });
            }
            const result = await studyPlanService_1.studyPlanService.getUserStudyPlans(userId, value);
            res.json({
                success: true,
                data: result.studyPlans,
                pagination: result.pagination,
            });
        }
        catch (error) {
            logger_1.logger.error('Error fetching user study plans', { error, userId: req.user?.id });
            res.status(500).json({
                success: false,
                error: {
                    code: 'FETCH_ERROR',
                    message: 'Failed to fetch study plans'
                }
            });
        }
    }
    /**
     * Complete a task in a study plan
     * POST /api/plan/:planId/completeTask
     */
    async completeTask(req, res) {
        try {
            const userId = req.user?.id;
            const { planId } = req.params;
            if (!userId) {
                return res.status(401).json({
                    success: false,
                    error: { code: 'UNAUTHORIZED', message: 'User not authenticated' }
                });
            }
            const { error, value } = studyPlan_1.completeTaskSchema.validate(req.body);
            if (error) {
                return res.status(400).json({
                    success: false,
                    error: {
                        code: 'VALIDATION_ERROR',
                        message: 'Invalid request data',
                        details: error.details.map((d) => ({ field: d.path.join('.'), message: d.message }))
                    }
                });
            }
            const updatedPlan = await studyPlanService_1.studyPlanService.completeTask(userId, planId, value.taskId, {
                actualMinutes: value.actualMinutes,
                notes: value.notes,
                difficulty: value.difficulty,
            });
            logger_1.logger.info('Task completed', {
                userId,
                planId,
                taskId: value.taskId,
                actualMinutes: value.actualMinutes,
            });
            res.json({
                success: true,
                data: updatedPlan,
            });
        }
        catch (error) {
            logger_1.logger.error('Error completing task', {
                error,
                planId: req.params.planId,
                userId: req.user?.id,
                taskId: req.body.taskId
            });
            if (error instanceof Error && (error.message === 'Study plan not found' ||
                error.message === 'Task not found in study plan')) {
                return res.status(404).json({
                    success: false,
                    error: { code: 'NOT_FOUND', message: error.message }
                });
            }
            res.status(500).json({
                success: false,
                error: {
                    code: 'COMPLETION_ERROR',
                    message: 'Failed to complete task'
                }
            });
        }
    }
    /**
     * Update a task in a study plan
     * PUT /api/plan/:planId/task
     */
    async updateTask(req, res) {
        try {
            const userId = req.user?.id;
            const { planId } = req.params;
            if (!userId) {
                return res.status(401).json({
                    success: false,
                    error: { code: 'UNAUTHORIZED', message: 'User not authenticated' }
                });
            }
            const { error, value } = studyPlan_1.updateTaskSchema.validate(req.body);
            if (error) {
                return res.status(400).json({
                    success: false,
                    error: {
                        code: 'VALIDATION_ERROR',
                        message: 'Invalid request data',
                        details: error.details.map((d) => ({ field: d.path.join('.'), message: d.message }))
                    }
                });
            }
            const { taskId, ...updates } = value;
            const updatedPlan = await studyPlanService_1.studyPlanService.updateTask(userId, planId, taskId, updates);
            logger_1.logger.info('Task updated', {
                userId,
                planId,
                taskId,
                updates,
            });
            res.json({
                success: true,
                data: updatedPlan,
            });
        }
        catch (error) {
            logger_1.logger.error('Error updating task', {
                error,
                planId: req.params.planId,
                userId: req.user?.id,
                taskId: req.body.taskId
            });
            if (error instanceof Error && (error.message === 'Study plan not found' ||
                error.message === 'Task not found in study plan')) {
                return res.status(404).json({
                    success: false,
                    error: { code: 'NOT_FOUND', message: error.message }
                });
            }
            res.status(500).json({
                success: false,
                error: {
                    code: 'UPDATE_ERROR',
                    message: 'Failed to update task'
                }
            });
        }
    }
    /**
     * Update study plan details
     * PUT /api/plan/:planId
     */
    async updateStudyPlan(req, res) {
        try {
            const userId = req.user?.id;
            const { planId } = req.params;
            if (!userId) {
                return res.status(401).json({
                    success: false,
                    error: { code: 'UNAUTHORIZED', message: 'User not authenticated' }
                });
            }
            const { error, value } = studyPlan_1.updateStudyPlanSchema.validate(req.body);
            if (error) {
                return res.status(400).json({
                    success: false,
                    error: {
                        code: 'VALIDATION_ERROR',
                        message: 'Invalid request data',
                        details: error.details.map((d) => ({ field: d.path.join('.'), message: d.message }))
                    }
                });
            }
            // Get current plan to verify ownership
            await studyPlanService_1.studyPlanService.getStudyPlan(userId, planId);
            // Update plan in database
            const updatedPlan = await studyPlanService_1.studyPlanService.updateStudyPlan(userId, planId, value);
            logger_1.logger.info('Study plan updated', {
                userId,
                planId,
                updates: value,
            });
            res.json({
                success: true,
                data: updatedPlan,
            });
        }
        catch (error) {
            logger_1.logger.error('Error updating study plan', {
                error,
                planId: req.params.planId,
                userId: req.user?.id
            });
            if (error instanceof Error && error.message === 'Study plan not found') {
                return res.status(404).json({
                    success: false,
                    error: { code: 'NOT_FOUND', message: 'Study plan not found' }
                });
            }
            res.status(500).json({
                success: false,
                error: {
                    code: 'UPDATE_ERROR',
                    message: 'Failed to update study plan'
                }
            });
        }
    }
    /**
     * Export study plan in various formats
     * GET /api/plan/:planId/export
     */
    async exportStudyPlan(req, res) {
        try {
            const userId = req.user?.id;
            const { planId } = req.params;
            if (!userId) {
                return res.status(401).json({
                    success: false,
                    error: { code: 'UNAUTHORIZED', message: 'User not authenticated' }
                });
            }
            const { error, value } = studyPlan_1.exportPlanSchema.validate(req.query);
            if (error) {
                return res.status(400).json({
                    success: false,
                    error: {
                        code: 'VALIDATION_ERROR',
                        message: 'Invalid query parameters',
                        details: error.details.map((d) => ({ field: d.path.join('.'), message: d.message }))
                    }
                });
            }
            const exportData = await studyPlanService_1.studyPlanService.exportStudyPlan(userId, planId, value.format, value.dateRange);
            logger_1.logger.info('Study plan exported', {
                userId,
                planId,
                format: value.format,
            });
            res.setHeader('Content-Type', exportData.format);
            res.setHeader('Content-Disposition', `attachment; filename="${exportData.filename}"`);
            res.send(exportData.data);
        }
        catch (error) {
            logger_1.logger.error('Error exporting study plan', {
                error,
                planId: req.params.planId,
                userId: req.user?.id
            });
            if (error instanceof Error && error.message === 'Study plan not found') {
                return res.status(404).json({
                    success: false,
                    error: { code: 'NOT_FOUND', message: 'Study plan not found' }
                });
            }
            if (error instanceof Error && error.message === 'Unsupported export format') {
                return res.status(400).json({
                    success: false,
                    error: { code: 'INVALID_FORMAT', message: 'Unsupported export format' }
                });
            }
            res.status(500).json({
                success: false,
                error: {
                    code: 'EXPORT_ERROR',
                    message: 'Failed to export study plan'
                }
            });
        }
    }
    /**
     * Delete a study plan
     * DELETE /api/plan/:planId
     */
    async deleteStudyPlan(req, res) {
        try {
            const userId = req.user?.id;
            const { planId } = req.params;
            if (!userId) {
                return res.status(401).json({
                    success: false,
                    error: { code: 'UNAUTHORIZED', message: 'User not authenticated' }
                });
            }
            await studyPlanService_1.studyPlanService.deleteStudyPlan(userId, planId);
            logger_1.logger.info('Study plan deleted', {
                userId,
                planId,
            });
            res.json({
                success: true,
                message: 'Study plan deleted successfully',
            });
        }
        catch (error) {
            logger_1.logger.error('Error deleting study plan', {
                error,
                planId: req.params.planId,
                userId: req.user?.id
            });
            if (error instanceof Error && error.message === 'Study plan not found') {
                return res.status(404).json({
                    success: false,
                    error: { code: 'NOT_FOUND', message: 'Study plan not found' }
                });
            }
            res.status(500).json({
                success: false,
                error: {
                    code: 'DELETE_ERROR',
                    message: 'Failed to delete study plan'
                }
            });
        }
    }
}
exports.StudyPlanController = StudyPlanController;
exports.studyPlanController = new StudyPlanController();
//# sourceMappingURL=studyPlanController.js.map