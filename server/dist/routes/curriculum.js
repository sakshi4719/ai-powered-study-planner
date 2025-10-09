"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const curriculumController_1 = require("../controllers/curriculumController");
const auth_1 = require("../middleware/auth");
const router = (0, express_1.Router)();
// Public routes
router.get('/subjects', curriculumController_1.getAllSubjects);
router.get('/subjects/search', curriculumController_1.searchSubjects);
router.get('/subjects/:subjectId', curriculumController_1.getSubjectById);
// Admin routes (for importing curriculum)
router.post('/import', curriculumController_1.importCurriculum); // TODO: Add admin authentication
// Protected routes (require authentication)
router.post('/enroll', auth_1.authenticateToken, curriculumController_1.enrollInSubject);
router.get('/my-subjects', auth_1.authenticateToken, curriculumController_1.getUserSubjects);
router.put('/subjects/:subjectId/progress', auth_1.authenticateToken, curriculumController_1.updateProgress);
exports.default = router;
//# sourceMappingURL=curriculum.js.map