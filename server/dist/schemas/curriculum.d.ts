import { z } from 'zod';
export declare const submoduleSchema: z.ZodObject<{
    submodule_number: z.ZodString;
    submodule_name: z.ZodNullable<z.ZodOptional<z.ZodString>>;
    submodule_hours: z.ZodOptional<z.ZodNullable<z.ZodNumber>>;
    topics: z.ZodArray<z.ZodString, "many">;
}, "strip", z.ZodTypeAny, {
    topics: string[];
    submodule_number: string;
    submodule_name?: string | null | undefined;
    submodule_hours?: number | null | undefined;
}, {
    topics: string[];
    submodule_number: string;
    submodule_name?: string | null | undefined;
    submodule_hours?: number | null | undefined;
}>;
export declare const moduleSchema: z.ZodObject<{
    module_number: z.ZodNumber;
    module_name: z.ZodString;
    module_hours: z.ZodNumber;
    submodules: z.ZodArray<z.ZodObject<{
        submodule_number: z.ZodString;
        submodule_name: z.ZodNullable<z.ZodOptional<z.ZodString>>;
        submodule_hours: z.ZodOptional<z.ZodNullable<z.ZodNumber>>;
        topics: z.ZodArray<z.ZodString, "many">;
    }, "strip", z.ZodTypeAny, {
        topics: string[];
        submodule_number: string;
        submodule_name?: string | null | undefined;
        submodule_hours?: number | null | undefined;
    }, {
        topics: string[];
        submodule_number: string;
        submodule_name?: string | null | undefined;
        submodule_hours?: number | null | undefined;
    }>, "many">;
}, "strip", z.ZodTypeAny, {
    submodules: {
        topics: string[];
        submodule_number: string;
        submodule_name?: string | null | undefined;
        submodule_hours?: number | null | undefined;
    }[];
    module_number: number;
    module_name: string;
    module_hours: number;
}, {
    submodules: {
        topics: string[];
        submodule_number: string;
        submodule_name?: string | null | undefined;
        submodule_hours?: number | null | undefined;
    }[];
    module_number: number;
    module_name: string;
    module_hours: number;
}>;
export declare const curriculumImportSchema: z.ZodObject<{
    subject_name: z.ZodString;
    total_subject_hours: z.ZodNumber;
    prerequisites: z.ZodArray<z.ZodString, "many">;
    modules: z.ZodArray<z.ZodObject<{
        module_number: z.ZodNumber;
        module_name: z.ZodString;
        module_hours: z.ZodNumber;
        submodules: z.ZodArray<z.ZodObject<{
            submodule_number: z.ZodString;
            submodule_name: z.ZodNullable<z.ZodOptional<z.ZodString>>;
            submodule_hours: z.ZodOptional<z.ZodNullable<z.ZodNumber>>;
            topics: z.ZodArray<z.ZodString, "many">;
        }, "strip", z.ZodTypeAny, {
            topics: string[];
            submodule_number: string;
            submodule_name?: string | null | undefined;
            submodule_hours?: number | null | undefined;
        }, {
            topics: string[];
            submodule_number: string;
            submodule_name?: string | null | undefined;
            submodule_hours?: number | null | undefined;
        }>, "many">;
    }, "strip", z.ZodTypeAny, {
        submodules: {
            topics: string[];
            submodule_number: string;
            submodule_name?: string | null | undefined;
            submodule_hours?: number | null | undefined;
        }[];
        module_number: number;
        module_name: string;
        module_hours: number;
    }, {
        submodules: {
            topics: string[];
            submodule_number: string;
            submodule_name?: string | null | undefined;
            submodule_hours?: number | null | undefined;
        }[];
        module_number: number;
        module_name: string;
        module_hours: number;
    }>, "many">;
}, "strip", z.ZodTypeAny, {
    prerequisites: string[];
    modules: {
        submodules: {
            topics: string[];
            submodule_number: string;
            submodule_name?: string | null | undefined;
            submodule_hours?: number | null | undefined;
        }[];
        module_number: number;
        module_name: string;
        module_hours: number;
    }[];
    subject_name: string;
    total_subject_hours: number;
}, {
    prerequisites: string[];
    modules: {
        submodules: {
            topics: string[];
            submodule_number: string;
            submodule_name?: string | null | undefined;
            submodule_hours?: number | null | undefined;
        }[];
        module_number: number;
        module_name: string;
        module_hours: number;
    }[];
    subject_name: string;
    total_subject_hours: number;
}>;
export declare const enrollmentSchema: z.ZodObject<{
    subjectId: z.ZodString;
}, "strip", z.ZodTypeAny, {
    subjectId: string;
}, {
    subjectId: string;
}>;
export declare const progressUpdateSchema: z.ZodObject<{
    progress: z.ZodNumber;
    currentModule: z.ZodOptional<z.ZodNumber>;
    currentSubmodule: z.ZodOptional<z.ZodString>;
    notes: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    progress: number;
    currentModule?: number | undefined;
    currentSubmodule?: string | undefined;
    notes?: string | undefined;
}, {
    progress: number;
    currentModule?: number | undefined;
    currentSubmodule?: string | undefined;
    notes?: string | undefined;
}>;
export declare const searchSchema: z.ZodObject<{
    query: z.ZodString;
    limit: z.ZodDefault<z.ZodNumber>;
    offset: z.ZodDefault<z.ZodNumber>;
}, "strip", z.ZodTypeAny, {
    query: string;
    limit: number;
    offset: number;
}, {
    query: string;
    limit?: number | undefined;
    offset?: number | undefined;
}>;
export type CurriculumImportRequest = z.infer<typeof curriculumImportSchema>;
export type EnrollmentRequest = z.infer<typeof enrollmentSchema>;
export type ProgressUpdateRequest = z.infer<typeof progressUpdateSchema>;
export type SearchRequest = z.infer<typeof searchSchema>;
//# sourceMappingURL=curriculum.d.ts.map