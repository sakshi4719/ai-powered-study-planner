import { z } from 'zod';
export declare const QuizQuestionSchema: z.ZodObject<{
    id: z.ZodString;
    text: z.ZodString;
    options: z.ZodArray<z.ZodString, "many">;
    correctIndex: z.ZodNumber;
    explanation: z.ZodString;
    difficulty: z.ZodEnum<["easy", "medium", "hard"]>;
    topicId: z.ZodString;
    timeLimit: z.ZodOptional<z.ZodNumber>;
}, "strip", z.ZodTypeAny, {
    options: string[];
    id: string;
    text: string;
    correctIndex: number;
    explanation: string;
    difficulty: "easy" | "medium" | "hard";
    topicId: string;
    timeLimit?: number | undefined;
}, {
    options: string[];
    id: string;
    text: string;
    correctIndex: number;
    explanation: string;
    difficulty: "easy" | "medium" | "hard";
    topicId: string;
    timeLimit?: number | undefined;
}>;
export declare const QuizSettingsSchema: z.ZodObject<{
    timeLimit: z.ZodOptional<z.ZodNumber>;
    shuffleQuestions: z.ZodDefault<z.ZodBoolean>;
    shuffleOptions: z.ZodDefault<z.ZodBoolean>;
    showExplanations: z.ZodDefault<z.ZodBoolean>;
    allowRetry: z.ZodDefault<z.ZodBoolean>;
    passingScore: z.ZodDefault<z.ZodNumber>;
}, "strip", z.ZodTypeAny, {
    shuffleQuestions: boolean;
    showExplanations: boolean;
    shuffleOptions: boolean;
    allowRetry: boolean;
    passingScore: number;
    timeLimit?: number | undefined;
}, {
    timeLimit?: number | undefined;
    shuffleQuestions?: boolean | undefined;
    showExplanations?: boolean | undefined;
    shuffleOptions?: boolean | undefined;
    allowRetry?: boolean | undefined;
    passingScore?: number | undefined;
}>;
export declare const QuizAnswerSchema: z.ZodObject<{
    questionId: z.ZodString;
    selectedIndex: z.ZodNumber;
    timeSpent: z.ZodNumber;
    isCorrect: z.ZodBoolean;
}, "strip", z.ZodTypeAny, {
    questionId: string;
    selectedIndex: number;
    timeSpent: number;
    isCorrect: boolean;
}, {
    questionId: string;
    selectedIndex: number;
    timeSpent: number;
    isCorrect: boolean;
}>;
export declare const QuizResultsSchema: z.ZodObject<{
    score: z.ZodNumber;
    totalQuestions: z.ZodNumber;
    correctAnswers: z.ZodNumber;
    timeSpent: z.ZodNumber;
    topicPerformance: z.ZodRecord<z.ZodString, z.ZodNumber>;
    answers: z.ZodArray<z.ZodObject<{
        questionId: z.ZodString;
        selectedIndex: z.ZodNumber;
        timeSpent: z.ZodNumber;
        isCorrect: z.ZodBoolean;
    }, "strip", z.ZodTypeAny, {
        questionId: string;
        selectedIndex: number;
        timeSpent: number;
        isCorrect: boolean;
    }, {
        questionId: string;
        selectedIndex: number;
        timeSpent: number;
        isCorrect: boolean;
    }>, "many">;
    passed: z.ZodBoolean;
    completedAt: z.ZodString;
}, "strip", z.ZodTypeAny, {
    completedAt: string;
    score: number;
    passed: boolean;
    timeSpent: number;
    totalQuestions: number;
    correctAnswers: number;
    topicPerformance: Record<string, number>;
    answers: {
        questionId: string;
        selectedIndex: number;
        timeSpent: number;
        isCorrect: boolean;
    }[];
}, {
    completedAt: string;
    score: number;
    passed: boolean;
    timeSpent: number;
    totalQuestions: number;
    correctAnswers: number;
    topicPerformance: Record<string, number>;
    answers: {
        questionId: string;
        selectedIndex: number;
        timeSpent: number;
        isCorrect: boolean;
    }[];
}>;
export declare const QuizGenerationRequestSchema: z.ZodObject<{
    topicIds: z.ZodArray<z.ZodString, "many">;
    questionCount: z.ZodDefault<z.ZodNumber>;
    difficulty: z.ZodDefault<z.ZodEnum<["easy", "medium", "hard", "mixed"]>>;
    timeLimit: z.ZodOptional<z.ZodNumber>;
    settings: z.ZodOptional<z.ZodObject<{
        timeLimit: z.ZodOptional<z.ZodNumber>;
        shuffleQuestions: z.ZodDefault<z.ZodBoolean>;
        shuffleOptions: z.ZodDefault<z.ZodBoolean>;
        showExplanations: z.ZodDefault<z.ZodBoolean>;
        allowRetry: z.ZodDefault<z.ZodBoolean>;
        passingScore: z.ZodDefault<z.ZodNumber>;
    }, "strip", z.ZodTypeAny, {
        shuffleQuestions: boolean;
        showExplanations: boolean;
        shuffleOptions: boolean;
        allowRetry: boolean;
        passingScore: number;
        timeLimit?: number | undefined;
    }, {
        timeLimit?: number | undefined;
        shuffleQuestions?: boolean | undefined;
        showExplanations?: boolean | undefined;
        shuffleOptions?: boolean | undefined;
        allowRetry?: boolean | undefined;
        passingScore?: number | undefined;
    }>>;
}, "strip", z.ZodTypeAny, {
    topicIds: string[];
    difficulty: "easy" | "medium" | "hard" | "mixed";
    questionCount: number;
    settings?: {
        shuffleQuestions: boolean;
        showExplanations: boolean;
        shuffleOptions: boolean;
        allowRetry: boolean;
        passingScore: number;
        timeLimit?: number | undefined;
    } | undefined;
    timeLimit?: number | undefined;
}, {
    topicIds: string[];
    settings?: {
        timeLimit?: number | undefined;
        shuffleQuestions?: boolean | undefined;
        showExplanations?: boolean | undefined;
        shuffleOptions?: boolean | undefined;
        allowRetry?: boolean | undefined;
        passingScore?: number | undefined;
    } | undefined;
    difficulty?: "easy" | "medium" | "hard" | "mixed" | undefined;
    timeLimit?: number | undefined;
    questionCount?: number | undefined;
}>;
export declare const QuizSessionSchema: z.ZodObject<{
    quizId: z.ZodString;
    answers: z.ZodArray<z.ZodObject<{
        questionId: z.ZodString;
        selectedIndex: z.ZodNumber;
        timeSpent: z.ZodNumber;
        isCorrect: z.ZodBoolean;
    }, "strip", z.ZodTypeAny, {
        questionId: string;
        selectedIndex: number;
        timeSpent: number;
        isCorrect: boolean;
    }, {
        questionId: string;
        selectedIndex: number;
        timeSpent: number;
        isCorrect: boolean;
    }>, "many">;
    timeSpent: z.ZodNumber;
    completed: z.ZodDefault<z.ZodBoolean>;
}, "strip", z.ZodTypeAny, {
    completed: boolean;
    timeSpent: number;
    answers: {
        questionId: string;
        selectedIndex: number;
        timeSpent: number;
        isCorrect: boolean;
    }[];
    quizId: string;
}, {
    timeSpent: number;
    answers: {
        questionId: string;
        selectedIndex: number;
        timeSpent: number;
        isCorrect: boolean;
    }[];
    quizId: string;
    completed?: boolean | undefined;
}>;
export declare const QuizUpdateSchema: z.ZodObject<{
    title: z.ZodOptional<z.ZodString>;
    settings: z.ZodOptional<z.ZodObject<{
        timeLimit: z.ZodOptional<z.ZodNumber>;
        shuffleQuestions: z.ZodDefault<z.ZodBoolean>;
        shuffleOptions: z.ZodDefault<z.ZodBoolean>;
        showExplanations: z.ZodDefault<z.ZodBoolean>;
        allowRetry: z.ZodDefault<z.ZodBoolean>;
        passingScore: z.ZodDefault<z.ZodNumber>;
    }, "strip", z.ZodTypeAny, {
        shuffleQuestions: boolean;
        showExplanations: boolean;
        shuffleOptions: boolean;
        allowRetry: boolean;
        passingScore: number;
        timeLimit?: number | undefined;
    }, {
        timeLimit?: number | undefined;
        shuffleQuestions?: boolean | undefined;
        showExplanations?: boolean | undefined;
        shuffleOptions?: boolean | undefined;
        allowRetry?: boolean | undefined;
        passingScore?: number | undefined;
    }>>;
}, "strip", z.ZodTypeAny, {
    title?: string | undefined;
    settings?: {
        shuffleQuestions: boolean;
        showExplanations: boolean;
        shuffleOptions: boolean;
        allowRetry: boolean;
        passingScore: number;
        timeLimit?: number | undefined;
    } | undefined;
}, {
    title?: string | undefined;
    settings?: {
        timeLimit?: number | undefined;
        shuffleQuestions?: boolean | undefined;
        showExplanations?: boolean | undefined;
        shuffleOptions?: boolean | undefined;
        allowRetry?: boolean | undefined;
        passingScore?: number | undefined;
    } | undefined;
}>;
export declare const QuizFilterSchema: z.ZodObject<{
    topicIds: z.ZodOptional<z.ZodArray<z.ZodString, "many">>;
    difficulty: z.ZodOptional<z.ZodEnum<["easy", "medium", "hard"]>>;
    completed: z.ZodOptional<z.ZodBoolean>;
    dateFrom: z.ZodOptional<z.ZodString>;
    dateTo: z.ZodOptional<z.ZodString>;
    limit: z.ZodDefault<z.ZodNumber>;
    offset: z.ZodDefault<z.ZodNumber>;
}, "strip", z.ZodTypeAny, {
    limit: number;
    offset: number;
    completed?: boolean | undefined;
    topicIds?: string[] | undefined;
    difficulty?: "easy" | "medium" | "hard" | undefined;
    dateFrom?: string | undefined;
    dateTo?: string | undefined;
}, {
    limit?: number | undefined;
    offset?: number | undefined;
    completed?: boolean | undefined;
    topicIds?: string[] | undefined;
    difficulty?: "easy" | "medium" | "hard" | undefined;
    dateFrom?: string | undefined;
    dateTo?: string | undefined;
}>;
export type QuizQuestion = z.infer<typeof QuizQuestionSchema>;
export type QuizSettings = z.infer<typeof QuizSettingsSchema>;
export type QuizAnswer = z.infer<typeof QuizAnswerSchema>;
export type QuizResults = z.infer<typeof QuizResultsSchema>;
export type QuizGenerationRequest = z.infer<typeof QuizGenerationRequestSchema>;
export type QuizSession = z.infer<typeof QuizSessionSchema>;
export type QuizUpdate = z.infer<typeof QuizUpdateSchema>;
export type QuizFilter = z.infer<typeof QuizFilterSchema>;
export declare const MOCK_QUESTION_TEMPLATES: {
    easy: {
        template: string;
        options: string[];
        explanation: string;
    }[];
    medium: {
        template: string;
        options: string[];
        explanation: string;
    }[];
    hard: {
        template: string;
        options: string[];
        explanation: string;
    }[];
};
//# sourceMappingURL=quiz.d.ts.map