"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const auth_1 = require("../middleware/auth");
const profileController_1 = require("../controllers/profileController");
const router = (0, express_1.Router)();
// All profile routes require authentication
router.use(auth_1.authenticateToken);
// GET /api/profile - Get user profile
router.get('/', (req, res) => profileController_1.profileController.getProfile(req, res));
// PUT /api/profile - Update user profile
router.put('/', (req, res) => profileController_1.profileController.updateProfile(req, res));
// POST /api/profile/change-password - Change password
router.post('/change-password', (req, res) => profileController_1.profileController.changePassword(req, res));
// POST /api/profile/export - Export user data
router.post('/export', (req, res) => profileController_1.profileController.exportData(req, res));
// DELETE /api/profile/account - Delete account
router.delete('/account', (req, res) => profileController_1.profileController.deleteAccount(req, res));
// GET /api/profile/stats - Get user statistics
router.get('/stats', (req, res) => profileController_1.profileController.getStats(req, res));
exports.default = router;
//# sourceMappingURL=profile.js.map