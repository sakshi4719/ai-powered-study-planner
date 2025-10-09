import { z } from 'zod';
export declare const mapTopicsRequestSchema: z.ZodObject<{
    course_code: z.ZodString;
    pdf_hashes: z.ZodArray<z.ZodString, "many">;
}, "strip", z.ZodTypeAny, {
    course_code: string;
    pdf_hashes: string[];
}, {
    course_code: string;
    pdf_hashes: string[];
}>;
export type MapTopicsRequest = z.infer<typeof mapTopicsRequestSchema>;
//# sourceMappingURL=microservices.d.ts.map