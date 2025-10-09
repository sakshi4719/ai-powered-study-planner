import { z } from 'zod';
export declare const loadMockDataSchema: z.ZodObject<{
    body: z.ZodObject<{
        dataType: z.ZodDefault<z.ZodEnum<["all", "topics", "files", "quizzes", "analytics"]>>;
        userId: z.ZodString;
    }, "strip", z.ZodTypeAny, {
        userId: string;
        dataType: "files" | "topics" | "quizzes" | "all" | "analytics";
    }, {
        userId: string;
        dataType?: "files" | "topics" | "quizzes" | "all" | "analytics" | undefined;
    }>;
}, "strip", z.ZodTypeAny, {
    body: {
        userId: string;
        dataType: "files" | "topics" | "quizzes" | "all" | "analytics";
    };
}, {
    body: {
        userId: string;
        dataType?: "files" | "topics" | "quizzes" | "all" | "analytics" | undefined;
    };
}>;
export declare const getJobsSchema: z.ZodObject<{
    query: z.ZodObject<{
        limit: z.ZodDefault<z.ZodEffects<z.ZodString, number, string>>;
        status: z.ZodOptional<z.ZodEnum<["all", "waiting", "active", "completed", "failed"]>>;
    }, "strip", z.ZodTypeAny, {
        limit: number;
        status?: "completed" | "failed" | "active" | "waiting" | "all" | undefined;
    }, {
        status?: "completed" | "failed" | "active" | "waiting" | "all" | undefined;
        limit?: string | undefined;
    }>;
}, "strip", z.ZodTypeAny, {
    query: {
        limit: number;
        status?: "completed" | "failed" | "active" | "waiting" | "all" | undefined;
    };
}, {
    query: {
        status?: "completed" | "failed" | "active" | "waiting" | "all" | undefined;
        limit?: string | undefined;
    };
}>;
export declare const getMetricsSchema: z.ZodObject<{
    query: z.ZodObject<{
        timeRange: z.ZodDefault<z.ZodEnum<["1h", "24h", "7d", "30d"]>>;
    }, "strip", z.ZodTypeAny, {
        timeRange: "7d" | "24h" | "1h" | "30d";
    }, {
        timeRange?: "7d" | "24h" | "1h" | "30d" | undefined;
    }>;
}, "strip", z.ZodTypeAny, {
    query: {
        timeRange: "7d" | "24h" | "1h" | "30d";
    };
}, {
    query: {
        timeRange?: "7d" | "24h" | "1h" | "30d" | undefined;
    };
}>;
export type LoadMockDataRequest = z.infer<typeof loadMockDataSchema>;
export type GetJobsRequest = z.infer<typeof getJobsSchema>;
export type GetMetricsRequest = z.infer<typeof getMetricsSchema>;
//# sourceMappingURL=admin.d.ts.map