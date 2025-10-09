"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.analysisRoutes = void 0;
const express_1 = require("express");
const analysisController_1 = require("../controllers/analysisController");
const auth_1 = require("../middleware/auth");
const requestLogger_1 = require("../middleware/requestLogger");
const router = (0, express_1.Router)();
exports.analysisRoutes = router;
// Apply middleware
router.use(requestLogger_1.requestLogger);
// Analysis endpoints
router.post('/analyze', auth_1.authenticateToken, (req, res) => analysisController_1.analysisController.analyzeFile(req, res));
router.get('/jobs/:jobId', auth_1.authenticateToken, (req, res) => analysisController_1.analysisController.getJobStatus(req, res));
// ML service endpoints
router.post('/ml/callback', (req, res) => analysisController_1.analysisController.handleMLCallback(req, res));
router.get('/ml/health', (req, res) => analysisController_1.analysisController.getMLHealth(req, res));
//# sourceMappingURL=analysis.js.map