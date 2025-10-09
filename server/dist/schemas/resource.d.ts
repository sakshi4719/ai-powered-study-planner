import { z } from 'zod';
export declare const ResourceTypeSchema: z.ZodEnum<["video", "article", "pdf", "exercise", "book", "website", "document", "image"]>;
export declare const CreateResourceSchema: z.ZodObject<{
    title: z.ZodString;
    description: z.ZodOptional<z.ZodString>;
    type: z.ZodEnum<["video", "article", "pdf", "exercise", "book", "website", "document", "image"]>;
    url: z.ZodOptional<z.ZodString>;
    content: z.ZodOptional<z.ZodString>;
    tags: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
    topicIds: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
    metadata: z.ZodDefault<z.ZodRecord<z.ZodString, z.ZodAny>>;
    isPublic: z.ZodDefault<z.ZodBoolean>;
}, "strip", z.ZodTypeAny, {
    type: "pdf" | "video" | "article" | "exercise" | "book" | "website" | "document" | "image";
    metadata: Record<string, any>;
    tags: string[];
    title: string;
    topicIds: string[];
    isPublic: boolean;
    description?: string | undefined;
    url?: string | undefined;
    content?: string | undefined;
}, {
    type: "pdf" | "video" | "article" | "exercise" | "book" | "website" | "document" | "image";
    title: string;
    description?: string | undefined;
    metadata?: Record<string, any> | undefined;
    tags?: string[] | undefined;
    url?: string | undefined;
    topicIds?: string[] | undefined;
    content?: string | undefined;
    isPublic?: boolean | undefined;
}>;
export declare const UpdateResourceSchema: z.ZodObject<{
    title: z.ZodOptional<z.ZodString>;
    description: z.ZodOptional<z.ZodOptional<z.ZodString>>;
    type: z.ZodOptional<z.ZodEnum<["video", "article", "pdf", "exercise", "book", "website", "document", "image"]>>;
    url: z.ZodOptional<z.ZodOptional<z.ZodString>>;
    content: z.ZodOptional<z.ZodOptional<z.ZodString>>;
    tags: z.ZodOptional<z.ZodDefault<z.ZodArray<z.ZodString, "many">>>;
    topicIds: z.ZodOptional<z.ZodDefault<z.ZodArray<z.ZodString, "many">>>;
    metadata: z.ZodOptional<z.ZodDefault<z.ZodRecord<z.ZodString, z.ZodAny>>>;
    isPublic: z.ZodOptional<z.ZodDefault<z.ZodBoolean>>;
}, "strip", z.ZodTypeAny, {
    type?: "pdf" | "video" | "article" | "exercise" | "book" | "website" | "document" | "image" | undefined;
    description?: string | undefined;
    metadata?: Record<string, any> | undefined;
    tags?: string[] | undefined;
    url?: string | undefined;
    title?: string | undefined;
    topicIds?: string[] | undefined;
    content?: string | undefined;
    isPublic?: boolean | undefined;
}, {
    type?: "pdf" | "video" | "article" | "exercise" | "book" | "website" | "document" | "image" | undefined;
    description?: string | undefined;
    metadata?: Record<string, any> | undefined;
    tags?: string[] | undefined;
    url?: string | undefined;
    title?: string | undefined;
    topicIds?: string[] | undefined;
    content?: string | undefined;
    isPublic?: boolean | undefined;
}>;
export declare const ResourceQuerySchema: z.ZodObject<{
    search: z.ZodOptional<z.ZodString>;
    type: z.ZodOptional<z.ZodEnum<["video", "article", "pdf", "exercise", "book", "website", "document", "image"]>>;
    tags: z.ZodOptional<z.ZodArray<z.ZodString, "many">>;
    topicIds: z.ZodOptional<z.ZodArray<z.ZodString, "many">>;
    isPublic: z.ZodOptional<z.ZodBoolean>;
    page: z.ZodDefault<z.ZodNumber>;
    limit: z.ZodDefault<z.ZodNumber>;
    sortBy: z.ZodDefault<z.ZodEnum<["title", "createdAt", "updatedAt", "type"]>>;
    sortOrder: z.ZodDefault<z.ZodEnum<["asc", "desc"]>>;
}, "strip", z.ZodTypeAny, {
    limit: number;
    page: number;
    sortBy: "type" | "createdAt" | "updatedAt" | "title";
    sortOrder: "asc" | "desc";
    type?: "pdf" | "video" | "article" | "exercise" | "book" | "website" | "document" | "image" | undefined;
    search?: string | undefined;
    tags?: string[] | undefined;
    topicIds?: string[] | undefined;
    isPublic?: boolean | undefined;
}, {
    type?: "pdf" | "video" | "article" | "exercise" | "book" | "website" | "document" | "image" | undefined;
    search?: string | undefined;
    limit?: number | undefined;
    tags?: string[] | undefined;
    topicIds?: string[] | undefined;
    page?: number | undefined;
    sortBy?: "type" | "createdAt" | "updatedAt" | "title" | undefined;
    sortOrder?: "asc" | "desc" | undefined;
    isPublic?: boolean | undefined;
}>;
export declare const BulkImportResourceSchema: z.ZodObject<{
    resources: z.ZodArray<z.ZodObject<{
        title: z.ZodString;
        description: z.ZodOptional<z.ZodString>;
        type: z.ZodEnum<["video", "article", "pdf", "exercise", "book", "website", "document", "image"]>;
        url: z.ZodOptional<z.ZodString>;
        content: z.ZodOptional<z.ZodString>;
        tags: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
        topicIds: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
        metadata: z.ZodDefault<z.ZodRecord<z.ZodString, z.ZodAny>>;
        isPublic: z.ZodDefault<z.ZodBoolean>;
    }, "strip", z.ZodTypeAny, {
        type: "pdf" | "video" | "article" | "exercise" | "book" | "website" | "document" | "image";
        metadata: Record<string, any>;
        tags: string[];
        title: string;
        topicIds: string[];
        isPublic: boolean;
        description?: string | undefined;
        url?: string | undefined;
        content?: string | undefined;
    }, {
        type: "pdf" | "video" | "article" | "exercise" | "book" | "website" | "document" | "image";
        title: string;
        description?: string | undefined;
        metadata?: Record<string, any> | undefined;
        tags?: string[] | undefined;
        url?: string | undefined;
        topicIds?: string[] | undefined;
        content?: string | undefined;
        isPublic?: boolean | undefined;
    }>, "many">;
    skipDuplicates: z.ZodDefault<z.ZodBoolean>;
}, "strip", z.ZodTypeAny, {
    resources: {
        type: "pdf" | "video" | "article" | "exercise" | "book" | "website" | "document" | "image";
        metadata: Record<string, any>;
        tags: string[];
        title: string;
        topicIds: string[];
        isPublic: boolean;
        description?: string | undefined;
        url?: string | undefined;
        content?: string | undefined;
    }[];
    skipDuplicates: boolean;
}, {
    resources: {
        type: "pdf" | "video" | "article" | "exercise" | "book" | "website" | "document" | "image";
        title: string;
        description?: string | undefined;
        metadata?: Record<string, any> | undefined;
        tags?: string[] | undefined;
        url?: string | undefined;
        topicIds?: string[] | undefined;
        content?: string | undefined;
        isPublic?: boolean | undefined;
    }[];
    skipDuplicates?: boolean | undefined;
}>;
export declare const ResourceExportSchema: z.ZodObject<{
    format: z.ZodDefault<z.ZodEnum<["json", "csv"]>>;
    includeContent: z.ZodDefault<z.ZodBoolean>;
    topicIds: z.ZodOptional<z.ZodArray<z.ZodString, "many">>;
    tags: z.ZodOptional<z.ZodArray<z.ZodString, "many">>;
}, "strip", z.ZodTypeAny, {
    format: "json" | "csv";
    includeContent: boolean;
    tags?: string[] | undefined;
    topicIds?: string[] | undefined;
}, {
    tags?: string[] | undefined;
    topicIds?: string[] | undefined;
    format?: "json" | "csv" | undefined;
    includeContent?: boolean | undefined;
}>;
export type ResourceType = z.infer<typeof ResourceTypeSchema>;
export type CreateResourceRequest = z.infer<typeof CreateResourceSchema>;
export type UpdateResourceRequest = z.infer<typeof UpdateResourceSchema>;
export type ResourceQuery = z.infer<typeof ResourceQuerySchema>;
export type BulkImportResourceRequest = z.infer<typeof BulkImportResourceSchema>;
export type ResourceExportRequest = z.infer<typeof ResourceExportSchema>;
//# sourceMappingURL=resource.d.ts.map