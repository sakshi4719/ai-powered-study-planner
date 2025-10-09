"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.MicroservicesService = void 0;
const child_process_1 = require("child_process");
const fs_1 = require("fs");
const path_1 = __importDefault(require("path"));
const logger_1 = require("@/utils/logger");
class MicroservicesService {
    static MICROSERVICES_DIR = path_1.default.join(process.cwd(), 'microservices');
    static TEMP_DIR = path_1.default.join(process.cwd(), 'temp');
    static PDF_NOTES_INPUT_DIR = path_1.default.join(process.cwd(), 'pdf_notes_input');
    static async ensureDirectory(dirPath) {
        try {
            await fs_1.promises.access(dirPath);
        }
        catch {
            await fs_1.promises.mkdir(dirPath, { recursive: true });
        }
    }
    static async executePythonScript(scriptPath, args, workingDir) {
        return new Promise((resolve, reject) => {
            logger_1.logger.info(`Executing Python script: ${scriptPath} with args: ${args.join(' ')}`);
            const pythonProcess = (0, child_process_1.spawn)('python', [scriptPath, ...args], {
                cwd: workingDir,
                stdio: ['pipe', 'pipe', 'pipe']
            });
            let stdout = '';
            let stderr = '';
            pythonProcess.stdout.on('data', (data) => {
                const output = data.toString();
                stdout += output;
                logger_1.logger.debug(`Python stdout: ${output.trim()}`);
            });
            pythonProcess.stderr.on('data', (data) => {
                const output = data.toString();
                stderr += output;
                logger_1.logger.debug(`Python stderr: ${output.trim()}`);
            });
            pythonProcess.on('close', (code) => {
                logger_1.logger.info(`Python script finished with exit code: ${code}`);
                if (code === 0) {
                    resolve({ stdout, stderr });
                }
                else {
                    reject(new Error(`Python script exited with code ${code}. Error: ${stderr}`));
                }
            });
            pythonProcess.on('error', (error) => {
                logger_1.logger.error(`Failed to start Python process: ${error.message}`);
                reject(new Error(`Failed to start Python process: ${error.message}`));
            });
        });
    }
    static async parseSyllabusFromFile(filePath) {
        const scriptPath = path_1.default.join(this.MICROSERVICES_DIR, 'objective_1', 'parser.py');
        const workingDir = path_1.default.join(this.MICROSERVICES_DIR, 'objective_1');
        const { stdout } = await this.executePythonScript(scriptPath, ['--pdf', filePath], workingDir);
        // Parse course codes from stdout
        return stdout
            .split('\n')
            .filter(line => line.trim())
            .map(line => line.trim());
    }
    static async hashPdfFiles() {
        await this.ensureDirectory(this.PDF_NOTES_INPUT_DIR);
        const scriptPath = path_1.default.join(this.MICROSERVICES_DIR, 'objective_2', 'pdf-hasher.py');
        const workingDir = path_1.default.join(this.MICROSERVICES_DIR, 'objective_2');
        await this.executePythonScript(scriptPath, ['--input_dir', this.PDF_NOTES_INPUT_DIR], workingDir);
    }
    static async mapTopicsToPages(syllabusJsonPath, pdfListPath) {
        const scriptPath = path_1.default.join(this.MICROSERVICES_DIR, 'objective_2', 'syllabus-page-mapper.py');
        const workingDir = path_1.default.join(this.MICROSERVICES_DIR, 'objective_2');
        await this.executePythonScript(scriptPath, ['--syllabus_json', syllabusJsonPath, '--pdf_list_file', pdfListPath], workingDir);
    }
    static async checkSyllabusExists(courseCode) {
        const syllabusJsonPath = path_1.default.join(this.MICROSERVICES_DIR, 'objective_2', 'extracted-syllabus', `${courseCode}.json`);
        try {
            await fs_1.promises.access(syllabusJsonPath);
            return true;
        }
        catch {
            return false;
        }
    }
    static getSyllabusPath(courseCode) {
        return path_1.default.join(this.MICROSERVICES_DIR, 'objective_2', 'extracted-syllabus', `${courseCode}.json`);
    }
    static getTempDir() {
        return this.TEMP_DIR;
    }
}
exports.MicroservicesService = MicroservicesService;
//# sourceMappingURL=microservicesService.js.map