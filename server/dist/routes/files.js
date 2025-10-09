"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const fileController_1 = require("../controllers/fileController");
const auth_1 = require("../middleware/auth");
const fileSecurityScan_1 = require("../middleware/fileSecurityScan");
const inputSanitization_1 = require("../middleware/inputSanitization");
const router = (0, express_1.Router)();
// All file routes require authentication
router.use(auth_1.authenticateToken);
// Generate signed URL for S3 upload
router.post('/signed-url', fileController_1.fileController.generateSignedUrl);
// Direct file upload with security scanning
router.post('/upload', fileController_1.uploadMiddleware, inputSanitization_1.validateFileUpload, fileSecurityScan_1.fileSecurityScan, fileController_1.fileController.uploadFile);
// Get user files
router.get('/', fileController_1.fileController.getUserFiles);
// Get specific file
router.get('/:fileId', fileController_1.fileController.getFile);
// Delete file
router.delete('/:fileId', fileController_1.fileController.deleteFile);
// Job status endpoint
router.get('/jobs/:jobId/status', fileController_1.fileController.getJobStatus);
// Queue statistics (admin endpoint)
router.get('/admin/queue/stats', fileController_1.fileController.getQueueStats);
exports.default = router;
//# sourceMappingURL=files.js.map