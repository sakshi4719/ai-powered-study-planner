import { z } from 'zod';
export declare const signedUrlRequestSchema: z.ZodObject<{
    filename: z.ZodString;
    contentType: z.ZodString;
    size: z.ZodNumber;
}, "strip", z.ZodTypeAny, {
    filename: string;
    size: number;
    contentType: string;
}, {
    filename: string;
    size: number;
    contentType: string;
}>;
export declare const fileUploadSchema: z.ZodObject<{
    originalName: z.ZodString;
    mimeType: z.ZodString;
    size: z.ZodNumber;
}, "strip", z.ZodTypeAny, {
    originalName: string;
    mimeType: string;
    size: number;
}, {
    originalName: string;
    mimeType: string;
    size: number;
}>;
export declare const fileQuerySchema: z.ZodObject<{
    page: z.ZodDefault<z.ZodOptional<z.ZodEffects<z.ZodString, number, string>>>;
    limit: z.ZodDefault<z.ZodOptional<z.ZodEffects<z.ZodString, number, string>>>;
    status: z.ZodOptional<z.ZodEnum<["uploading", "processing", "completed", "failed"]>>;
}, "strip", z.ZodTypeAny, {
    limit: number;
    page: number;
    status?: "uploading" | "completed" | "failed" | "processing" | undefined;
}, {
    status?: "uploading" | "completed" | "failed" | "processing" | undefined;
    limit?: string | undefined;
    page?: string | undefined;
}>;
export declare const fileParamsSchema: z.ZodObject<{
    fileId: z.ZodString;
}, "strip", z.ZodTypeAny, {
    fileId: string;
}, {
    fileId: string;
}>;
export type SignedUrlRequest = z.infer<typeof signedUrlRequestSchema>;
export type FileUploadRequest = z.infer<typeof fileUploadSchema>;
export type FileQuery = z.infer<typeof fileQuerySchema>;
export type FileParams = z.infer<typeof fileParamsSchema>;
//# sourceMappingURL=file.d.ts.map