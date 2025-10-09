"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.mapSyllabusTopics = exports.hashPdfNotes = exports.parseSyllabus = void 0;
const fs_1 = require("fs");
const path_1 = __importDefault(require("path"));
const uuid_1 = require("uuid");
const logger_1 = require("@/utils/logger");
const microservicesService_1 = require("@/services/microservicesService");
const parseSyllabus = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({
                success: false,
                error: 'No syllabus PDF file provided'
            });
        }
        await microservicesService_1.MicroservicesService.ensureDirectory(microservicesService_1.MicroservicesService.getTempDir());
        // Create temporary file path
        const tempFileName = `${(0, uuid_1.v4)()}.pdf`;
        const tempFilePath = path_1.default.join(microservicesService_1.MicroservicesService.getTempDir(), tempFileName);
        // Save uploaded file to temp directory
        await fs_1.promises.writeFile(tempFilePath, req.file.buffer);
        logger_1.logger.info(`Processing syllabus PDF: ${req.file.originalname}`);
        try {
            const parsedCourses = await microservicesService_1.MicroservicesService.parseSyllabusFromFile(tempFilePath);
            logger_1.logger.info(`Successfully parsed ${parsedCourses.length} courses from syllabus`);
            res.json({
                success: true,
                message: 'Syllabus parsed successfully.',
                parsed_courses: parsedCourses
            });
        }
        finally {
            // Clean up temporary file
            try {
                await fs_1.promises.unlink(tempFilePath);
            }
            catch (error) {
                logger_1.logger.warn(`Failed to delete temporary file: ${tempFilePath}`);
            }
        }
    }
    catch (error) {
        logger_1.logger.error('Error parsing syllabus:', error);
        res.status(500).json({
            success: false,
            error: error instanceof Error ? error.message : 'Internal server error'
        });
    }
};
exports.parseSyllabus = parseSyllabus;
const hashPdfNotes = async (req, res) => {
    try {
        logger_1.logger.info('Starting PDF hashing process');
        await microservicesService_1.MicroservicesService.hashPdfFiles();
        logger_1.logger.info('PDF hashing process completed successfully');
        res.json({
            success: true,
            message: "PDF hashing process completed successfully. Output is in the 'hashed-pdfs' directory."
        });
    }
    catch (error) {
        logger_1.logger.error('Error hashing PDF notes:', error);
        res.status(500).json({
            success: false,
            error: error instanceof Error ? error.message : 'Internal server error'
        });
    }
};
exports.hashPdfNotes = hashPdfNotes;
const mapSyllabusTopics = async (req, res) => {
    try {
        const { course_code, pdf_hashes } = req.body;
        if (!course_code || !Array.isArray(pdf_hashes) || pdf_hashes.length === 0) {
            return res.status(400).json({
                success: false,
                error: 'Missing required fields: course_code and pdf_hashes array'
            });
        }
        await microservicesService_1.MicroservicesService.ensureDirectory(microservicesService_1.MicroservicesService.getTempDir());
        // Verify syllabus file exists
        const syllabusExists = await microservicesService_1.MicroservicesService.checkSyllabusExists(course_code);
        if (!syllabusExists) {
            return res.status(404).json({
                success: false,
                error: `Syllabus file not found for course code: ${course_code}`
            });
        }
        // Create temporary PDF list file
        const tempListFileName = `${(0, uuid_1.v4)()}.txt`;
        const tempListPath = path_1.default.join(microservicesService_1.MicroservicesService.getTempDir(), tempListFileName);
        const pdfListContent = pdf_hashes.join('\n');
        await fs_1.promises.writeFile(tempListPath, pdfListContent);
        logger_1.logger.info(`Mapping topics for course ${course_code} with ${pdf_hashes.length} PDFs`);
        try {
            const syllabusJsonPath = microservicesService_1.MicroservicesService.getSyllabusPath(course_code);
            await microservicesService_1.MicroservicesService.mapTopicsToPages(syllabusJsonPath, tempListPath);
            const outputPath = `mapped-syllabus/${course_code}.json`;
            logger_1.logger.info(`Successfully mapped topics for course ${course_code}`);
            res.json({
                success: true,
                message: 'Syllabus topics mapped to PDF pages successfully.',
                output_path: outputPath
            });
        }
        finally {
            // Clean up temporary list file
            try {
                await fs_1.promises.unlink(tempListPath);
            }
            catch (error) {
                logger_1.logger.warn(`Failed to delete temporary file: ${tempListPath}`);
            }
        }
    }
    catch (error) {
        logger_1.logger.error('Error mapping syllabus topics:', error);
        res.status(500).json({
            success: false,
            error: error instanceof Error ? error.message : 'Internal server error'
        });
    }
};
exports.mapSyllabusTopics = mapSyllabusTopics;
//# sourceMappingURL=microservicesController.js.map