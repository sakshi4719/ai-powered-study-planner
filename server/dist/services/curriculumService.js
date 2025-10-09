"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CurriculumService = void 0;
const prisma_1 = require("../utils/prisma");
class CurriculumService {
    /**
     * Import curriculum data from PDF processing
     */
    async importCurriculum(data) {
        try {
            // Create or update subject
            const subject = await prisma_1.prisma.subject.upsert({
                where: { name: data.subject_name },
                update: {
                    totalHours: data.total_subject_hours,
                    prerequisites: data.prerequisites,
                },
                create: {
                    name: data.subject_name,
                    totalHours: data.total_subject_hours,
                    prerequisites: data.prerequisites,
                },
            });
            // Process modules
            for (const moduleData of data.modules) {
                const module = await prisma_1.prisma.module.upsert({
                    where: {
                        subjectId_moduleNumber: {
                            subjectId: subject.id,
                            moduleNumber: moduleData.module_number,
                        },
                    },
                    update: {
                        name: moduleData.module_name,
                        hours: moduleData.module_hours,
                    },
                    create: {
                        subjectId: subject.id,
                        moduleNumber: moduleData.module_number,
                        name: moduleData.module_name,
                        hours: moduleData.module_hours,
                    },
                });
                // Process submodules
                for (const submoduleData of moduleData.submodules) {
                    await prisma_1.prisma.submodule.upsert({
                        where: {
                            moduleId_submoduleNumber: {
                                moduleId: module.id,
                                submoduleNumber: submoduleData.submodule_number,
                            },
                        },
                        update: {
                            name: submoduleData.submodule_name || null,
                            hours: submoduleData.submodule_hours,
                            topics: submoduleData.topics,
                        },
                        create: {
                            moduleId: module.id,
                            submoduleNumber: submoduleData.submodule_number,
                            name: submoduleData.submodule_name || null,
                            hours: submoduleData.submodule_hours,
                            topics: submoduleData.topics,
                        },
                    });
                }
            }
            return subject;
        }
        catch (error) {
            const errorMessage = error instanceof Error ? error.message : 'Unknown error';
            throw new Error(`Failed to import curriculum: ${errorMessage}`);
        }
    }
    /**
     * Get all subjects
     */
    async getAllSubjects() {
        return prisma_1.prisma.subject.findMany({
            include: {
                modules: {
                    include: {
                        submodules: true,
                    },
                    orderBy: { moduleNumber: 'asc' },
                },
            },
        });
    }
    /**
     * Get subject by ID with full curriculum structure
     */
    async getSubjectById(subjectId) {
        const subject = await prisma_1.prisma.subject.findUnique({
            where: { id: subjectId },
            include: {
                modules: {
                    include: {
                        submodules: true,
                    },
                    orderBy: { moduleNumber: 'asc' },
                },
            },
        });
        if (!subject) {
            throw new Error('Subject not found');
        }
        return subject;
    }
    /**
     * Enroll user in a subject
     */
    async enrollUserInSubject(userId, subjectId) {
        // Check if subject exists
        const subject = await prisma_1.prisma.subject.findUnique({
            where: { id: subjectId },
        });
        if (!subject) {
            throw new Error('Subject not found');
        }
        // Check if user is already enrolled
        const existingEnrollment = await prisma_1.prisma.userSubject.findUnique({
            where: {
                userId_subjectId: {
                    userId,
                    subjectId,
                },
            },
        });
        if (existingEnrollment) {
            throw new Error('User is already enrolled in this subject');
        }
        // Create enrollment
        return prisma_1.prisma.userSubject.create({
            data: {
                userId,
                subjectId,
                progress: 0,
                currentModule: 1,
            },
            include: {
                subject: {
                    include: {
                        modules: {
                            include: {
                                submodules: true,
                            },
                            orderBy: { moduleNumber: 'asc' },
                        },
                    },
                },
            },
        });
    }
    /**
     * Get user's enrolled subjects
     */
    async getUserSubjects(userId) {
        return prisma_1.prisma.userSubject.findMany({
            where: { userId },
            include: {
                subject: {
                    include: {
                        modules: {
                            include: {
                                submodules: true,
                            },
                            orderBy: { moduleNumber: 'asc' },
                        },
                    },
                },
            },
            orderBy: { enrolledAt: 'desc' },
        });
    }
    /**
     * Update user progress in a subject
     */
    async updateUserProgress(userId, subjectId, progress, currentModule, currentSubmodule) {
        const userSubject = await prisma_1.prisma.userSubject.findUnique({
            where: {
                userId_subjectId: {
                    userId,
                    subjectId,
                },
            },
        });
        if (!userSubject) {
            throw new Error('User is not enrolled in this subject');
        }
        const updateData = { progress };
        if (currentModule !== undefined) {
            updateData.currentModule = currentModule;
        }
        if (currentSubmodule !== undefined) {
            updateData.currentSubmodule = currentSubmodule;
        }
        // Mark as completed if progress is 100%
        if (progress >= 100 && !userSubject.completedAt) {
            updateData.completedAt = new Date();
        }
        return prisma_1.prisma.userSubject.update({
            where: {
                userId_subjectId: {
                    userId,
                    subjectId,
                },
            },
            data: updateData,
            include: {
                subject: true,
            },
        });
    }
    /**
     * Search subjects by name or keywords
     */
    async searchSubjects(query) {
        return prisma_1.prisma.subject.findMany({
            where: {
                OR: [
                    { name: { contains: query, mode: 'insensitive' } },
                    { description: { contains: query, mode: 'insensitive' } },
                ],
            },
            include: {
                modules: {
                    include: {
                        submodules: true,
                    },
                    orderBy: { moduleNumber: 'asc' },
                },
            },
        });
    }
}
exports.CurriculumService = CurriculumService;
//# sourceMappingURL=curriculumService.js.map