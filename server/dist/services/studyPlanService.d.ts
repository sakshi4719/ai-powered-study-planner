export interface PlanTask {
    id: string;
    topicId: string;
    title: string;
    description: string;
    estimatedMinutes: number;
    actualMinutes?: number;
    status: 'pending' | 'in_progress' | 'completed' | 'skipped';
    dependencies: string[];
    resources: string[];
    priority: number;
    difficulty: 'easy' | 'medium' | 'hard';
}
export interface PlanDay {
    date: string;
    tasks: PlanTask[];
    totalMinutes: number;
    completedMinutes: number;
    isWeekend: boolean;
}
export interface StudyPlanSettings {
    studyDaysPerWeek: number;
    breakDuration: number;
    sessionDuration: number;
    prioritizeWeakTopics: boolean;
    includeReviewSessions: boolean;
}
export interface GenerateStudyPlanRequest {
    name: string;
    examDate?: Date;
    dailyStudyMinutes: number;
    startDate?: Date;
    topicIds: string[];
    preferences: StudyPlanSettings;
}
export declare class StudyPlanService {
    /**
     * Generate a comprehensive study plan based on topics and user preferences
     */
    generateStudyPlan(userId: string, request: GenerateStudyPlanRequest): Promise<{
        days: PlanDay[];
        settings: StudyPlanSettings;
        name: string;
        id: string;
        createdAt: Date;
        updatedAt: Date;
        userId: string;
        examDate: Date | null;
        totalMinutes: number;
        completedMinutes: number;
    }>;
    /**
     * Generate tasks from topics with different types and priorities
     */
    private generateTasksFromTopics;
    /**
     * Calculate task priority based on topic characteristics
     */
    private calculatePriority;
    /**
     * Determine difficulty level from confidence score
     */
    private getDifficultyFromConfidence;
    /**
     * Resolve task dependencies and sort tasks topologically
     */
    private resolveDependencies;
    /**
     * Schedule tasks across available days
     */
    private scheduleTasks;
    /**
     * Get study plan by ID
     */
    getStudyPlan(userId: string, planId: string): Promise<{
        days: PlanDay[];
        settings: StudyPlanSettings;
        name: string;
        id: string;
        createdAt: Date;
        updatedAt: Date;
        userId: string;
        examDate: Date | null;
        totalMinutes: number;
        completedMinutes: number;
    }>;
    /**
     * Get all study plans for a user
     */
    getUserStudyPlans(userId: string, options?: {
        page?: number;
        limit?: number;
        sortBy?: string;
        sortOrder?: 'asc' | 'desc';
        status?: string;
    }): Promise<{
        studyPlans: {
            days: PlanDay[];
            settings: StudyPlanSettings;
            name: string;
            id: string;
            createdAt: Date;
            updatedAt: Date;
            userId: string;
            examDate: Date | null;
            totalMinutes: number;
            completedMinutes: number;
        }[];
        pagination: {
            page: number;
            limit: number;
            total: number;
            pages: number;
        };
    }>;
    /**
     * Complete a task and update progress
     */
    completeTask(userId: string, planId: string, taskId: string, data: {
        actualMinutes?: number;
        notes?: string;
        difficulty?: 'easy' | 'medium' | 'hard';
    }): Promise<{
        days: PlanDay[];
        settings: StudyPlanSettings;
        name: string;
        id: string;
        createdAt: Date;
        updatedAt: Date;
        userId: string;
        examDate: Date | null;
        totalMinutes: number;
        completedMinutes: number;
    }>;
    /**
     * Update task status or details
     */
    updateTask(userId: string, planId: string, taskId: string, updates: {
        status?: 'pending' | 'in_progress' | 'completed' | 'skipped';
        estimatedMinutes?: number;
        actualMinutes?: number;
        notes?: string;
    }): Promise<{
        days: PlanDay[];
        settings: StudyPlanSettings;
        name: string;
        id: string;
        createdAt: Date;
        updatedAt: Date;
        userId: string;
        examDate: Date | null;
        totalMinutes: number;
        completedMinutes: number;
    }>;
    /**
     * Export study plan in various formats
     */
    exportStudyPlan(userId: string, planId: string, format: 'json' | 'ical' | 'csv', dateRange?: {
        startDate: Date;
        endDate: Date;
    }): Promise<{
        format: string;
        filename: string;
        data: string;
    }>;
    /**
     * Update study plan details
     */
    updateStudyPlan(userId: string, planId: string, updates: {
        name?: string;
        examDate?: Date;
        settings?: StudyPlanSettings;
    }): Promise<{
        days: PlanDay[];
        settings: StudyPlanSettings;
        name: string;
        id: string;
        createdAt: Date;
        updatedAt: Date;
        userId: string;
        examDate: Date | null;
        totalMinutes: number;
        completedMinutes: number;
    }>;
    /**
     * Delete a study plan
     */
    deleteStudyPlan(userId: string, planId: string): Promise<{
        success: boolean;
    }>;
}
export declare const studyPlanService: StudyPlanService;
//# sourceMappingURL=studyPlanService.d.ts.map