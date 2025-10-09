"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.fileParamsSchema = exports.fileQuerySchema = exports.fileUploadSchema = exports.signedUrlRequestSchema = void 0;
const zod_1 = require("zod");
exports.signedUrlRequestSchema = zod_1.z.object({
    filename: zod_1.z.string().min(1).max(255),
    contentType: zod_1.z.string().min(1),
    size: zod_1.z.number().positive().max(26214400), // 25MB max
});
exports.fileUploadSchema = zod_1.z.object({
    originalName: zod_1.z.string().min(1).max(255),
    mimeType: zod_1.z.string().min(1),
    size: zod_1.z.number().positive().max(26214400),
});
exports.fileQuerySchema = zod_1.z.object({
    page: zod_1.z.string().transform(Number).optional().default('1'),
    limit: zod_1.z.string().transform(Number).optional().default('20'),
    status: zod_1.z.enum(['uploading', 'processing', 'completed', 'failed']).optional(),
});
exports.fileParamsSchema = zod_1.z.object({
    fileId: zod_1.z.string().cuid(),
});
//# sourceMappingURL=file.js.map