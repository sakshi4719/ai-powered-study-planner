"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.mapTopicsRequestSchema = void 0;
const zod_1 = require("zod");
exports.mapTopicsRequestSchema = zod_1.z.object({
    course_code: zod_1.z.string().min(1, 'Course code is required'),
    pdf_hashes: zod_1.z.array(zod_1.z.string().regex(/^[a-f0-9]+\.pdf$/, 'Invalid PDF hash format')).min(1, 'At least one PDF hash is required')
});
//# sourceMappingURL=microservices.js.map