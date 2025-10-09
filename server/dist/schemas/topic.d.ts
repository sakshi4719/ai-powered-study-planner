import { z } from 'zod';
export declare const topicResourceSchema: z.ZodObject<{
    id: z.ZodOptional<z.ZodString>;
    title: z.ZodString;
    type: z.ZodEnum<["video", "article", "pdf", "exercise"]>;
    url: z.ZodOptional<z.ZodString>;
    description: z.ZodString;
    tags: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
}, "strip", z.ZodTypeAny, {
    type: "pdf" | "video" | "article" | "exercise";
    description: string;
    tags: string[];
    title: string;
    id?: string | undefined;
    url?: string | undefined;
}, {
    type: "pdf" | "video" | "article" | "exercise";
    description: string;
    title: string;
    id?: string | undefined;
    tags?: string[] | undefined;
    url?: string | undefined;
}>;
export declare const createTopicSchema: z.ZodObject<{
    title: z.ZodString;
    description: z.ZodOptional<z.ZodString>;
    subtopics: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
    confidence: z.ZodNumber;
    estimatedMinutes: z.ZodDefault<z.ZodNumber>;
    masteryLevel: z.ZodDefault<z.ZodNumber>;
    prerequisites: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
    resources: z.ZodDefault<z.ZodArray<z.ZodObject<{
        id: z.ZodOptional<z.ZodString>;
        title: z.ZodString;
        type: z.ZodEnum<["video", "article", "pdf", "exercise"]>;
        url: z.ZodOptional<z.ZodString>;
        description: z.ZodString;
        tags: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
    }, "strip", z.ZodTypeAny, {
        type: "pdf" | "video" | "article" | "exercise";
        description: string;
        tags: string[];
        title: string;
        id?: string | undefined;
        url?: string | undefined;
    }, {
        type: "pdf" | "video" | "article" | "exercise";
        description: string;
        title: string;
        id?: string | undefined;
        tags?: string[] | undefined;
        url?: string | undefined;
    }>, "many">>;
}, "strip", z.ZodTypeAny, {
    resources: {
        type: "pdf" | "video" | "article" | "exercise";
        description: string;
        tags: string[];
        title: string;
        id?: string | undefined;
        url?: string | undefined;
    }[];
    prerequisites: string[];
    title: string;
    subtopics: string[];
    confidence: number;
    estimatedMinutes: number;
    masteryLevel: number;
    description?: string | undefined;
}, {
    title: string;
    confidence: number;
    resources?: {
        type: "pdf" | "video" | "article" | "exercise";
        description: string;
        title: string;
        id?: string | undefined;
        tags?: string[] | undefined;
        url?: string | undefined;
    }[] | undefined;
    prerequisites?: string[] | undefined;
    description?: string | undefined;
    subtopics?: string[] | undefined;
    estimatedMinutes?: number | undefined;
    masteryLevel?: number | undefined;
}>;
export declare const updateTopicSchema: z.ZodObject<{
    title: z.ZodOptional<z.ZodString>;
    description: z.ZodOptional<z.ZodOptional<z.ZodString>>;
    subtopics: z.ZodOptional<z.ZodDefault<z.ZodArray<z.ZodString, "many">>>;
    confidence: z.ZodOptional<z.ZodNumber>;
    estimatedMinutes: z.ZodOptional<z.ZodDefault<z.ZodNumber>>;
    masteryLevel: z.ZodOptional<z.ZodDefault<z.ZodNumber>>;
    prerequisites: z.ZodOptional<z.ZodDefault<z.ZodArray<z.ZodString, "many">>>;
    resources: z.ZodOptional<z.ZodDefault<z.ZodArray<z.ZodObject<{
        id: z.ZodOptional<z.ZodString>;
        title: z.ZodString;
        type: z.ZodEnum<["video", "article", "pdf", "exercise"]>;
        url: z.ZodOptional<z.ZodString>;
        description: z.ZodString;
        tags: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
    }, "strip", z.ZodTypeAny, {
        type: "pdf" | "video" | "article" | "exercise";
        description: string;
        tags: string[];
        title: string;
        id?: string | undefined;
        url?: string | undefined;
    }, {
        type: "pdf" | "video" | "article" | "exercise";
        description: string;
        title: string;
        id?: string | undefined;
        tags?: string[] | undefined;
        url?: string | undefined;
    }>, "many">>>;
}, "strip", z.ZodTypeAny, {
    resources?: {
        type: "pdf" | "video" | "article" | "exercise";
        description: string;
        tags: string[];
        title: string;
        id?: string | undefined;
        url?: string | undefined;
    }[] | undefined;
    prerequisites?: string[] | undefined;
    description?: string | undefined;
    title?: string | undefined;
    subtopics?: string[] | undefined;
    confidence?: number | undefined;
    estimatedMinutes?: number | undefined;
    masteryLevel?: number | undefined;
}, {
    resources?: {
        type: "pdf" | "video" | "article" | "exercise";
        description: string;
        title: string;
        id?: string | undefined;
        tags?: string[] | undefined;
        url?: string | undefined;
    }[] | undefined;
    prerequisites?: string[] | undefined;
    description?: string | undefined;
    title?: string | undefined;
    subtopics?: string[] | undefined;
    confidence?: number | undefined;
    estimatedMinutes?: number | undefined;
    masteryLevel?: number | undefined;
}>;
export declare const topicQuerySchema: z.ZodObject<{
    page: z.ZodDefault<z.ZodPipeline<z.ZodEffects<z.ZodString, number, string>, z.ZodNumber>>;
    limit: z.ZodDefault<z.ZodPipeline<z.ZodEffects<z.ZodString, number, string>, z.ZodNumber>>;
    search: z.ZodOptional<z.ZodString>;
    sortBy: z.ZodDefault<z.ZodEnum<["title", "confidence", "masteryLevel", "estimatedMinutes", "createdAt", "updatedAt"]>>;
    sortOrder: z.ZodDefault<z.ZodEnum<["asc", "desc"]>>;
    minConfidence: z.ZodOptional<z.ZodPipeline<z.ZodEffects<z.ZodString, number, string>, z.ZodNumber>>;
    maxConfidence: z.ZodOptional<z.ZodPipeline<z.ZodEffects<z.ZodString, number, string>, z.ZodNumber>>;
    minMastery: z.ZodOptional<z.ZodPipeline<z.ZodEffects<z.ZodString, number, string>, z.ZodNumber>>;
    maxMastery: z.ZodOptional<z.ZodPipeline<z.ZodEffects<z.ZodString, number, string>, z.ZodNumber>>;
    hasPrerequisites: z.ZodOptional<z.ZodEffects<z.ZodString, boolean, string>>;
    tags: z.ZodOptional<z.ZodEffects<z.ZodString, string[], string>>;
}, "strip", z.ZodTypeAny, {
    limit: number;
    page: number;
    sortBy: "createdAt" | "updatedAt" | "title" | "confidence" | "estimatedMinutes" | "masteryLevel";
    sortOrder: "asc" | "desc";
    search?: string | undefined;
    tags?: string[] | undefined;
    minConfidence?: number | undefined;
    maxConfidence?: number | undefined;
    minMastery?: number | undefined;
    maxMastery?: number | undefined;
    hasPrerequisites?: boolean | undefined;
}, {
    search?: string | undefined;
    limit?: string | undefined;
    tags?: string | undefined;
    page?: string | undefined;
    sortBy?: "createdAt" | "updatedAt" | "title" | "confidence" | "estimatedMinutes" | "masteryLevel" | undefined;
    sortOrder?: "asc" | "desc" | undefined;
    minConfidence?: string | undefined;
    maxConfidence?: string | undefined;
    minMastery?: string | undefined;
    maxMastery?: string | undefined;
    hasPrerequisites?: string | undefined;
}>;
export declare const topicNotesSchema: z.ZodObject<{
    notes: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    notes?: string | undefined;
}, {
    notes?: string | undefined;
}>;
export declare const topicIdSchema: z.ZodObject<{
    topicId: z.ZodString;
}, "strip", z.ZodTypeAny, {
    topicId: string;
}, {
    topicId: string;
}>;
export type CreateTopicRequest = z.infer<typeof createTopicSchema>;
export type UpdateTopicRequest = z.infer<typeof updateTopicSchema>;
export type TopicQueryParams = z.infer<typeof topicQuerySchema>;
export type TopicNotesRequest = z.infer<typeof topicNotesSchema>;
export type TopicIdParams = z.infer<typeof topicIdSchema>;
export type TopicResource = z.infer<typeof topicResourceSchema>;
//# sourceMappingURL=topic.d.ts.map