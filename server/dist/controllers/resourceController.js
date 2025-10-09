"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.resourceController = exports.ResourceController = void 0;
const resourceService_1 = require("../services/resourceService");
const resource_1 = require("../schemas/resource");
class ResourceController {
    // GET /api/resources
    async getResources(req, res) {
        try {
            const userId = req.user.id;
            const query = resource_1.ResourceQuerySchema.parse(req.query);
            const result = await resourceService_1.resourceService.getResources(userId, query);
            res.json({
                success: true,
                data: result
            });
        }
        catch (error) {
            console.error('Error fetching resources:', error);
            res.status(400).json({
                success: false,
                error: error instanceof Error ? error.message : 'Unknown error'
            });
        }
    }
    // GET /api/resources/:id
    async getResourceById(req, res) {
        try {
            const userId = req.user.id;
            const { id } = req.params;
            const resource = await resourceService_1.resourceService.getResourceById(userId, id);
            if (!resource) {
                return res.status(404).json({
                    success: false,
                    error: 'Resource not found'
                });
            }
            res.json({
                success: true,
                data: resource
            });
        }
        catch (error) {
            console.error('Error fetching resource:', error);
            res.status(500).json({
                success: false,
                error: 'Internal server error'
            });
        }
    }
    // POST /api/resources
    async createResource(req, res) {
        try {
            const userId = req.user.id;
            const data = resource_1.CreateResourceSchema.parse(req.body);
            const resource = await resourceService_1.resourceService.createResource(userId, data);
            res.status(201).json({
                success: true,
                data: resource
            });
        }
        catch (error) {
            console.error('Error creating resource:', error);
            if (error instanceof Error && error.message === 'Duplicate resource detected') {
                return res.status(409).json({
                    success: false,
                    error: 'A similar resource already exists'
                });
            }
            res.status(400).json({
                success: false,
                error: error instanceof Error ? error.message : 'Unknown error'
            });
        }
    }
    // PUT /api/resources/:id
    async updateResource(req, res) {
        try {
            const userId = req.user.id;
            const { id } = req.params;
            const data = resource_1.UpdateResourceSchema.parse(req.body);
            const resource = await resourceService_1.resourceService.updateResource(userId, id, data);
            res.json({
                success: true,
                data: resource
            });
        }
        catch (error) {
            console.error('Error updating resource:', error);
            if (error instanceof Error && error.message === 'Resource not found') {
                return res.status(404).json({
                    success: false,
                    error: 'Resource not found'
                });
            }
            res.status(400).json({
                success: false,
                error: error instanceof Error ? error.message : 'Unknown error'
            });
        }
    }
    // DELETE /api/resources/:id
    async deleteResource(req, res) {
        try {
            const userId = req.user.id;
            const { id } = req.params;
            await resourceService_1.resourceService.deleteResource(userId, id);
            res.json({
                success: true,
                message: 'Resource deleted successfully'
            });
        }
        catch (error) {
            console.error('Error deleting resource:', error);
            if (error instanceof Error && error.message === 'Resource not found') {
                return res.status(404).json({
                    success: false,
                    error: 'Resource not found'
                });
            }
            res.status(500).json({
                success: false,
                error: 'Internal server error'
            });
        }
    }
    // POST /api/resources/bulk-import
    async bulkImportResources(req, res) {
        try {
            const userId = req.user.id;
            const data = resource_1.BulkImportResourceSchema.parse(req.body);
            const result = await resourceService_1.resourceService.bulkImportResources(userId, data);
            res.json({
                success: true,
                data: result
            });
        }
        catch (error) {
            console.error('Error bulk importing resources:', error);
            res.status(400).json({
                success: false,
                error: error instanceof Error ? error.message : 'Unknown error'
            });
        }
    }
    // POST /api/resources/export
    async exportResources(req, res) {
        try {
            const userId = req.user.id;
            const query = resource_1.ResourceExportSchema.parse(req.body);
            const result = await resourceService_1.resourceService.exportResources(userId, query);
            if (query.format === 'csv') {
                res.setHeader('Content-Type', 'text/csv');
                res.setHeader('Content-Disposition', 'attachment; filename="resources.csv"');
                res.send(result);
            }
            else {
                res.json({
                    success: true,
                    data: result
                });
            }
        }
        catch (error) {
            console.error('Error exporting resources:', error);
            res.status(400).json({
                success: false,
                error: error instanceof Error ? error.message : 'Unknown error'
            });
        }
    }
    // POST /api/resources/:id/topics
    async associateWithTopics(req, res) {
        try {
            const userId = req.user.id;
            const { id } = req.params;
            const { topicIds } = req.body;
            if (!Array.isArray(topicIds)) {
                return res.status(400).json({
                    success: false,
                    error: 'topicIds must be an array'
                });
            }
            const resource = await resourceService_1.resourceService.associateWithTopics(userId, id, topicIds);
            res.json({
                success: true,
                data: resource
            });
        }
        catch (error) {
            console.error('Error associating resource with topics:', error);
            if (error instanceof Error && error.message === 'Resource not found') {
                return res.status(404).json({
                    success: false,
                    error: 'Resource not found'
                });
            }
            res.status(400).json({
                success: false,
                error: error instanceof Error ? error.message : 'Unknown error'
            });
        }
    }
    // DELETE /api/resources/:id/topics
    async removeFromTopics(req, res) {
        try {
            const userId = req.user.id;
            const { id } = req.params;
            const { topicIds } = req.body;
            if (!Array.isArray(topicIds)) {
                return res.status(400).json({
                    success: false,
                    error: 'topicIds must be an array'
                });
            }
            const resource = await resourceService_1.resourceService.removeFromTopics(userId, id, topicIds);
            res.json({
                success: true,
                data: resource
            });
        }
        catch (error) {
            console.error('Error removing resource from topics:', error);
            if (error instanceof Error && error.message === 'Resource not found') {
                return res.status(404).json({
                    success: false,
                    error: 'Resource not found'
                });
            }
            res.status(400).json({
                success: false,
                error: error instanceof Error ? error.message : 'Unknown error'
            });
        }
    }
    // GET /api/topics/:topicId/resources
    async getResourcesByTopic(req, res) {
        try {
            const userId = req.user.id;
            const { topicId } = req.params;
            const resources = await resourceService_1.resourceService.getResourcesByTopic(userId, topicId);
            res.json({
                success: true,
                data: resources
            });
        }
        catch (error) {
            console.error('Error fetching resources by topic:', error);
            res.status(500).json({
                success: false,
                error: 'Internal server error'
            });
        }
    }
}
exports.ResourceController = ResourceController;
exports.resourceController = new ResourceController();
//# sourceMappingURL=resourceController.js.map