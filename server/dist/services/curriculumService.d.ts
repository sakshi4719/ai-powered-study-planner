export interface CurriculumData {
    subject_name: string;
    total_subject_hours: number;
    prerequisites: string[];
    modules: {
        module_number: number;
        module_name: string;
        module_hours: number;
        submodules: {
            submodule_number: string;
            submodule_name?: string | null;
            submodule_hours?: number | null;
            topics: string[];
        }[];
    }[];
}
export declare class CurriculumService {
    /**
     * Import curriculum data from PDF processing
     */
    importCurriculum(data: CurriculumData): Promise<{
        name: string;
        id: string;
        createdAt: Date;
        updatedAt: Date;
        totalHours: number;
        prerequisites: import("@prisma/client/runtime/library").JsonValue;
        description: string | null;
    }>;
    /**
     * Get all subjects
     */
    getAllSubjects(): Promise<({
        modules: ({
            submodules: {
                hours: number | null;
                name: string | null;
                id: string;
                createdAt: Date;
                updatedAt: Date;
                topics: import("@prisma/client/runtime/library").JsonValue;
                moduleId: string;
                submoduleNumber: string;
            }[];
        } & {
            hours: number;
            name: string;
            id: string;
            createdAt: Date;
            updatedAt: Date;
            subjectId: string;
            moduleNumber: number;
        })[];
    } & {
        name: string;
        id: string;
        createdAt: Date;
        updatedAt: Date;
        totalHours: number;
        prerequisites: import("@prisma/client/runtime/library").JsonValue;
        description: string | null;
    })[]>;
    /**
     * Get subject by ID with full curriculum structure
     */
    getSubjectById(subjectId: string): Promise<{
        modules: ({
            submodules: {
                hours: number | null;
                name: string | null;
                id: string;
                createdAt: Date;
                updatedAt: Date;
                topics: import("@prisma/client/runtime/library").JsonValue;
                moduleId: string;
                submoduleNumber: string;
            }[];
        } & {
            hours: number;
            name: string;
            id: string;
            createdAt: Date;
            updatedAt: Date;
            subjectId: string;
            moduleNumber: number;
        })[];
    } & {
        name: string;
        id: string;
        createdAt: Date;
        updatedAt: Date;
        totalHours: number;
        prerequisites: import("@prisma/client/runtime/library").JsonValue;
        description: string | null;
    }>;
    /**
     * Enroll user in a subject
     */
    enrollUserInSubject(userId: string, subjectId: string): Promise<{
        subject: {
            modules: ({
                submodules: {
                    hours: number | null;
                    name: string | null;
                    id: string;
                    createdAt: Date;
                    updatedAt: Date;
                    topics: import("@prisma/client/runtime/library").JsonValue;
                    moduleId: string;
                    submoduleNumber: string;
                }[];
            } & {
                hours: number;
                name: string;
                id: string;
                createdAt: Date;
                updatedAt: Date;
                subjectId: string;
                moduleNumber: number;
            })[];
        } & {
            name: string;
            id: string;
            createdAt: Date;
            updatedAt: Date;
            totalHours: number;
            prerequisites: import("@prisma/client/runtime/library").JsonValue;
            description: string | null;
        };
    } & {
        id: string;
        createdAt: Date;
        updatedAt: Date;
        userId: string;
        subjectId: string;
        enrolledAt: Date;
        completedAt: Date | null;
        progress: import("@prisma/client/runtime/library").Decimal;
        currentModule: number | null;
        currentSubmodule: string | null;
        notes: string | null;
    }>;
    /**
     * Get user's enrolled subjects
     */
    getUserSubjects(userId: string): Promise<({
        subject: {
            modules: ({
                submodules: {
                    hours: number | null;
                    name: string | null;
                    id: string;
                    createdAt: Date;
                    updatedAt: Date;
                    topics: import("@prisma/client/runtime/library").JsonValue;
                    moduleId: string;
                    submoduleNumber: string;
                }[];
            } & {
                hours: number;
                name: string;
                id: string;
                createdAt: Date;
                updatedAt: Date;
                subjectId: string;
                moduleNumber: number;
            })[];
        } & {
            name: string;
            id: string;
            createdAt: Date;
            updatedAt: Date;
            totalHours: number;
            prerequisites: import("@prisma/client/runtime/library").JsonValue;
            description: string | null;
        };
    } & {
        id: string;
        createdAt: Date;
        updatedAt: Date;
        userId: string;
        subjectId: string;
        enrolledAt: Date;
        completedAt: Date | null;
        progress: import("@prisma/client/runtime/library").Decimal;
        currentModule: number | null;
        currentSubmodule: string | null;
        notes: string | null;
    })[]>;
    /**
     * Update user progress in a subject
     */
    updateUserProgress(userId: string, subjectId: string, progress: number, currentModule?: number, currentSubmodule?: string): Promise<{
        subject: {
            name: string;
            id: string;
            createdAt: Date;
            updatedAt: Date;
            totalHours: number;
            prerequisites: import("@prisma/client/runtime/library").JsonValue;
            description: string | null;
        };
    } & {
        id: string;
        createdAt: Date;
        updatedAt: Date;
        userId: string;
        subjectId: string;
        enrolledAt: Date;
        completedAt: Date | null;
        progress: import("@prisma/client/runtime/library").Decimal;
        currentModule: number | null;
        currentSubmodule: string | null;
        notes: string | null;
    }>;
    /**
     * Search subjects by name or keywords
     */
    searchSubjects(query: string): Promise<({
        modules: ({
            submodules: {
                hours: number | null;
                name: string | null;
                id: string;
                createdAt: Date;
                updatedAt: Date;
                topics: import("@prisma/client/runtime/library").JsonValue;
                moduleId: string;
                submoduleNumber: string;
            }[];
        } & {
            hours: number;
            name: string;
            id: string;
            createdAt: Date;
            updatedAt: Date;
            subjectId: string;
            moduleNumber: number;
        })[];
    } & {
        name: string;
        id: string;
        createdAt: Date;
        updatedAt: Date;
        totalHours: number;
        prerequisites: import("@prisma/client/runtime/library").JsonValue;
        description: string | null;
    })[]>;
}
//# sourceMappingURL=curriculumService.d.ts.map