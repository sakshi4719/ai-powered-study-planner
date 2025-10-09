"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const multer_1 = __importDefault(require("multer"));
const express_validator_1 = require("express-validator");
const microservicesController_1 = require("@/controllers/microservicesController");
const validateRequest_1 = require("@/middleware/validateRequest");
const router = (0, express_1.Router)();
// Configure multer for file uploads
const upload = (0, multer_1.default)({
    storage: multer_1.default.memoryStorage(),
    limits: {
        fileSize: 50 * 1024 * 1024, // 50MB limit
    },
    fileFilter: (req, file, cb) => {
        // Only allow PDF files
        if (file.mimetype === 'application/pdf') {
            cb(null, true);
        }
        else {
            cb(new Error('Only PDF files are allowed'));
        }
    }
});
// Validation middleware for map-topics endpoint
const validateMapTopicsRequest = [
    (0, express_validator_1.body)('course_code')
        .isString()
        .trim()
        .isLength({ min: 1 })
        .withMessage('Course code is required and must be a non-empty string'),
    (0, express_validator_1.body)('pdf_hashes')
        .isArray({ min: 1 })
        .withMessage('pdf_hashes must be a non-empty array'),
    (0, express_validator_1.body)('pdf_hashes.*')
        .isString()
        .trim()
        .matches(/^[a-f0-9]+\.pdf$/)
        .withMessage('Each PDF hash must be a valid hash string ending with .pdf'),
    validateRequest_1.validateRequest
];
// Routes
router.post('/syllabus/parse', upload.single('syllabusPdf'), microservicesController_1.parseSyllabus);
router.post('/notes/hash', microservicesController_1.hashPdfNotes);
router.post('/syllabus/map-topics', validateMapTopicsRequest, microservicesController_1.mapSyllabusTopics);
exports.default = router;
//# sourceMappingURL=microservices.js.map