"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.searchSchema = exports.progressUpdateSchema = exports.enrollmentSchema = exports.curriculumImportSchema = exports.moduleSchema = exports.submoduleSchema = void 0;
const zod_1 = require("zod");
exports.submoduleSchema = zod_1.z.object({
    submodule_number: zod_1.z.string(),
    submodule_name: zod_1.z.string().optional().nullable(),
    submodule_hours: zod_1.z.number().nullable().optional(),
    topics: zod_1.z.array(zod_1.z.string()),
});
exports.moduleSchema = zod_1.z.object({
    module_number: zod_1.z.number().int().positive(),
    module_name: zod_1.z.string().min(1, 'Module name is required'),
    module_hours: zod_1.z.number().int().min(0),
    submodules: zod_1.z.array(exports.submoduleSchema),
});
exports.curriculumImportSchema = zod_1.z.object({
    subject_name: zod_1.z.string().min(1, 'Subject name is required'),
    total_subject_hours: zod_1.z.number().int().positive('Total hours must be positive'),
    prerequisites: zod_1.z.array(zod_1.z.string()),
    modules: zod_1.z.array(exports.moduleSchema).min(1, 'At least one module is required'),
});
exports.enrollmentSchema = zod_1.z.object({
    subjectId: zod_1.z.string().cuid('Invalid subject ID'),
});
exports.progressUpdateSchema = zod_1.z.object({
    progress: zod_1.z.number().min(0).max(100, 'Progress must be between 0 and 100'),
    currentModule: zod_1.z.number().int().positive().optional(),
    currentSubmodule: zod_1.z.string().optional(),
    notes: zod_1.z.string().optional(),
});
exports.searchSchema = zod_1.z.object({
    query: zod_1.z.string().min(1, 'Search query is required'),
    limit: zod_1.z.number().int().min(1).max(100).default(20),
    offset: zod_1.z.number().int().min(0).default(0),
});
//# sourceMappingURL=curriculum.js.map