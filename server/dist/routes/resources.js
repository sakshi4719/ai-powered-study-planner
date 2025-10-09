"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const resourceController_1 = require("../controllers/resourceController");
const auth_1 = require("../middleware/auth");
const router = (0, express_1.Router)();
// Apply authentication middleware to all routes
router.use(auth_1.authenticateToken);
// Resource CRUD operations
router.get('/', resourceController_1.resourceController.getResources.bind(resourceController_1.resourceController));
router.get('/:id', resourceController_1.resourceController.getResourceById.bind(resourceController_1.resourceController));
router.post('/', resourceController_1.resourceController.createResource.bind(resourceController_1.resourceController));
router.put('/:id', resourceController_1.resourceController.updateResource.bind(resourceController_1.resourceController));
router.delete('/:id', resourceController_1.resourceController.deleteResource.bind(resourceController_1.resourceController));
// Bulk operations
router.post('/bulk-import', resourceController_1.resourceController.bulkImportResources.bind(resourceController_1.resourceController));
router.post('/export', resourceController_1.resourceController.exportResources.bind(resourceController_1.resourceController));
// Topic associations
router.post('/:id/topics', resourceController_1.resourceController.associateWithTopics.bind(resourceController_1.resourceController));
router.delete('/:id/topics', resourceController_1.resourceController.removeFromTopics.bind(resourceController_1.resourceController));
exports.default = router;
//# sourceMappingURL=resources.js.map