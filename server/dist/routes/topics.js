"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const auth_1 = require("../middleware/auth");
const topicController_1 = require("../controllers/topicController");
const resourceController_1 = require("../controllers/resourceController");
const router = (0, express_1.Router)();
// Apply authentication middleware to all routes
router.use(auth_1.authenticateToken);
// Topic CRUD routes
router.get('/', topicController_1.getTopics);
router.post('/', topicController_1.createTopic);
router.get('/stats', topicController_1.getTopicStats);
router.get('/:topicId', topicController_1.getTopicById);
router.put('/:topicId', topicController_1.updateTopic);
router.delete('/:topicId', topicController_1.deleteTopic);
// Topic-specific functionality
router.post('/:topicId/notes', topicController_1.updateTopicNotes);
router.get('/:topicId/relationships', topicController_1.getTopicRelationships);
router.get('/:topicId/resources', resourceController_1.resourceController.getResourcesByTopic.bind(resourceController_1.resourceController));
exports.default = router;
//# sourceMappingURL=topics.js.map