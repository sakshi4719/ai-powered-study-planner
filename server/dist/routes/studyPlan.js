"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const studyPlanController_1 = require("../controllers/studyPlanController");
const auth_1 = require("../middleware/auth");
const router = (0, express_1.Router)();
// Apply authentication middleware to all routes
router.use(auth_1.authenticateToken);
// Study plan routes
router.post('/generate', studyPlanController_1.studyPlanController.generateStudyPlan.bind(studyPlanController_1.studyPlanController));
router.get('/', studyPlanController_1.studyPlanController.getUserStudyPlans.bind(studyPlanController_1.studyPlanController));
router.get('/:planId', studyPlanController_1.studyPlanController.getStudyPlan.bind(studyPlanController_1.studyPlanController));
router.put('/:planId', studyPlanController_1.studyPlanController.updateStudyPlan.bind(studyPlanController_1.studyPlanController));
router.delete('/:planId', studyPlanController_1.studyPlanController.deleteStudyPlan.bind(studyPlanController_1.studyPlanController));
// Task management routes
router.post('/:planId/completeTask', studyPlanController_1.studyPlanController.completeTask.bind(studyPlanController_1.studyPlanController));
router.put('/:planId/task', studyPlanController_1.studyPlanController.updateTask.bind(studyPlanController_1.studyPlanController));
// Export routes
router.get('/:planId/export', studyPlanController_1.studyPlanController.exportStudyPlan.bind(studyPlanController_1.studyPlanController));
exports.default = router;
//# sourceMappingURL=studyPlan.js.map