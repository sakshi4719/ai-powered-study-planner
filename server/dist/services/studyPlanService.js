"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.studyPlanService = exports.StudyPlanService = void 0;
const client_1 = require("@prisma/client");
const uuid_1 = require("uuid");
const date_fns_1 = require("date-fns");
const prisma = new client_1.PrismaClient();
class StudyPlanService {
    /**
     * Generate a comprehensive study plan based on topics and user preferences
     */
    async generateStudyPlan(userId, request) {
        const { name, examDate, dailyStudyMinutes, startDate, topicIds, preferences } = request;
        // Fetch topics with their data
        const topics = await prisma.topic.findMany({
            where: {
                userId,
                id: { in: topicIds }
            }
        });
        if (topics.length === 0) {
            throw new Error('No valid topics found for study plan generation');
        }
        // Calculate plan parameters
        const planStartDate = startDate || new Date();
        const totalStudyMinutes = topics.reduce((sum, topic) => sum + topic.estimatedMinutes, 0);
        const availableDays = examDate ? (0, date_fns_1.differenceInDays)(examDate, planStartDate) : Math.ceil(totalStudyMinutes / dailyStudyMinutes);
        // Generate tasks from topics
        const tasks = this.generateTasksFromTopics(topics, preferences);
        // Create dependency graph and sort tasks
        const sortedTasks = this.resolveDependencies(tasks, topics);
        // Schedule tasks across days
        const days = this.scheduleTasks(sortedTasks, planStartDate, dailyStudyMinutes, availableDays, preferences);
        // Create study plan in database
        const studyPlan = await prisma.studyPlan.create({
            data: {
                userId,
                name,
                examDate,
                totalMinutes: totalStudyMinutes,
                completedMinutes: 0,
                days: JSON.stringify(days),
                settings: JSON.stringify(preferences),
            }
        });
        return {
            ...studyPlan,
            days,
            settings: preferences,
        };
    }
    /**
     * Generate tasks from topics with different types and priorities
     */
    generateTasksFromTopics(topics, preferences) {
        const tasks = [];
        topics.forEach(topic => {
            const baseMinutes = topic.estimatedMinutes;
            const masteryLevel = parseFloat(topic.masteryLevel.toString());
            // Adjust time based on mastery level (lower mastery = more time)
            const adjustedMinutes = Math.ceil(baseMinutes * (1.5 - masteryLevel));
            // Create main study task
            const studyTask = {
                id: (0, uuid_1.v4)(),
                topicId: topic.id,
                title: `Study: ${topic.title}`,
                description: topic.description || `Study the fundamentals of ${topic.title}`,
                estimatedMinutes: Math.max(adjustedMinutes * 0.7, 30), // 70% for initial study
                status: 'pending',
                dependencies: topic.prerequisites || [],
                resources: topic.resources || [],
                priority: this.calculatePriority(topic, masteryLevel),
                difficulty: this.getDifficultyFromConfidence(parseFloat(topic.confidence.toString())),
            };
            tasks.push(studyTask);
            // Create practice task
            const practiceTask = {
                id: (0, uuid_1.v4)(),
                topicId: topic.id,
                title: `Practice: ${topic.title}`,
                description: `Practice exercises and problems for ${topic.title}`,
                estimatedMinutes: Math.max(adjustedMinutes * 0.2, 15), // 20% for practice
                status: 'pending',
                dependencies: [studyTask.id],
                resources: [],
                priority: studyTask.priority - 1,
                difficulty: studyTask.difficulty,
            };
            tasks.push(practiceTask);
            // Create review task if enabled
            if (preferences.includeReviewSessions) {
                const reviewTask = {
                    id: (0, uuid_1.v4)(),
                    topicId: topic.id,
                    title: `Review: ${topic.title}`,
                    description: `Review and reinforce understanding of ${topic.title}`,
                    estimatedMinutes: Math.max(adjustedMinutes * 0.1, 10), // 10% for review
                    status: 'pending',
                    dependencies: [practiceTask.id],
                    resources: [],
                    priority: studyTask.priority - 2,
                    difficulty: 'easy',
                };
                tasks.push(reviewTask);
            }
        });
        return tasks;
    }
    /**
     * Calculate task priority based on topic characteristics
     */
    calculatePriority(topic, masteryLevel) {
        const confidence = parseFloat(topic.confidence.toString());
        const hasPrerequisites = (topic.prerequisites || []).length > 0;
        // Higher priority for:
        // - Lower mastery level (needs more attention)
        // - Lower confidence (uncertain topics)
        // - Topics with prerequisites (foundational)
        let priority = 100;
        priority -= masteryLevel * 30; // 0-30 points based on mastery
        priority -= confidence * 20; // 0-20 points based on confidence
        priority += hasPrerequisites ? 20 : 0; // +20 for prerequisite topics
        return Math.max(priority, 1);
    }
    /**
     * Determine difficulty level from confidence score
     */
    getDifficultyFromConfidence(confidence) {
        if (confidence >= 0.8)
            return 'easy';
        if (confidence >= 0.5)
            return 'medium';
        return 'hard';
    }
    /**
     * Resolve task dependencies and sort tasks topologically
     */
    resolveDependencies(tasks, topics) {
        const taskMap = new Map(tasks.map(task => [task.id, task]));
        const topicMap = new Map(topics.map(topic => [topic.id, topic]));
        const visited = new Set();
        const visiting = new Set();
        const sorted = [];
        // Add topic-level dependencies
        tasks.forEach(task => {
            const topic = topicMap.get(task.topicId);
            if (topic && topic.prerequisites) {
                const prereqTasks = tasks.filter(t => topic.prerequisites.includes(t.topicId) && t.title.startsWith('Study:'));
                task.dependencies.push(...prereqTasks.map(t => t.id));
            }
        });
        const visit = (taskId) => {
            if (visiting.has(taskId)) {
                // Circular dependency detected, skip this dependency
                return;
            }
            if (visited.has(taskId))
                return;
            const task = taskMap.get(taskId);
            if (!task)
                return;
            visiting.add(taskId);
            // Visit dependencies first
            task.dependencies.forEach(depId => {
                if (taskMap.has(depId)) {
                    visit(depId);
                }
            });
            visiting.delete(taskId);
            visited.add(taskId);
            sorted.push(task);
        };
        // Sort by priority first, then resolve dependencies
        const prioritySorted = [...tasks].sort((a, b) => b.priority - a.priority);
        prioritySorted.forEach(task => visit(task.id));
        return sorted;
    }
    /**
     * Schedule tasks across available days
     */
    scheduleTasks(tasks, startDate, dailyMinutes, availableDays, preferences) {
        const days = [];
        let currentDate = new Date(startDate);
        let taskIndex = 0;
        for (let dayIndex = 0; dayIndex < availableDays && taskIndex < tasks.length; dayIndex++) {
            // Skip weekends if user prefers weekdays only
            if (preferences.studyDaysPerWeek < 7 && (0, date_fns_1.isWeekend)(currentDate)) {
                currentDate = (0, date_fns_1.addDays)(currentDate, 1);
                continue;
            }
            const day = {
                date: (0, date_fns_1.format)(currentDate, 'yyyy-MM-dd'),
                tasks: [],
                totalMinutes: 0,
                completedMinutes: 0,
                isWeekend: (0, date_fns_1.isWeekend)(currentDate),
            };
            let remainingMinutes = dailyMinutes;
            // Fill the day with tasks
            while (remainingMinutes > 0 && taskIndex < tasks.length) {
                const task = tasks[taskIndex];
                // Check if task dependencies are satisfied
                const dependenciesSatisfied = task.dependencies.every(depId => {
                    return days.some(d => d.tasks.some(t => t.id === depId && t.status === 'completed'));
                }) || task.dependencies.length === 0;
                if (!dependenciesSatisfied) {
                    // Find next task with satisfied dependencies
                    let nextTaskIndex = taskIndex + 1;
                    while (nextTaskIndex < tasks.length) {
                        const nextTask = tasks[nextTaskIndex];
                        const nextDependenciesSatisfied = nextTask.dependencies.every(depId => {
                            return days.some(d => d.tasks.some(t => t.id === depId && t.status === 'completed'));
                        }) || nextTask.dependencies.length === 0;
                        if (nextDependenciesSatisfied) {
                            // Swap tasks
                            [tasks[taskIndex], tasks[nextTaskIndex]] = [tasks[nextTaskIndex], tasks[taskIndex]];
                            break;
                        }
                        nextTaskIndex++;
                    }
                    if (nextTaskIndex >= tasks.length) {
                        // No more tasks with satisfied dependencies
                        break;
                    }
                }
                const currentTask = tasks[taskIndex];
                if (currentTask.estimatedMinutes <= remainingMinutes) {
                    // Task fits in remaining time
                    day.tasks.push({ ...currentTask });
                    day.totalMinutes += currentTask.estimatedMinutes;
                    remainingMinutes -= currentTask.estimatedMinutes;
                    taskIndex++;
                }
                else if (day.tasks.length === 0) {
                    // Task is too big but day is empty, split the task
                    const partialTask = {
                        ...currentTask,
                        id: (0, uuid_1.v4)(),
                        title: `${currentTask.title} (Part 1)`,
                        estimatedMinutes: remainingMinutes,
                    };
                    day.tasks.push(partialTask);
                    day.totalMinutes += remainingMinutes;
                    // Update original task
                    currentTask.estimatedMinutes -= remainingMinutes;
                    currentTask.title = `${currentTask.title} (Part 2)`;
                    remainingMinutes = 0;
                }
                else {
                    // Task doesn't fit, move to next day
                    break;
                }
            }
            days.push(day);
            currentDate = (0, date_fns_1.addDays)(currentDate, 1);
        }
        return days;
    }
    /**
     * Get study plan by ID
     */
    async getStudyPlan(userId, planId) {
        const studyPlan = await prisma.studyPlan.findFirst({
            where: {
                id: planId,
                userId,
            }
        });
        if (!studyPlan) {
            throw new Error('Study plan not found');
        }
        return {
            ...studyPlan,
            days: JSON.parse(studyPlan.days),
            settings: JSON.parse(studyPlan.settings),
        };
    }
    /**
     * Get all study plans for a user
     */
    async getUserStudyPlans(userId, options = {}) {
        const { page = 1, limit = 20, sortBy = 'updatedAt', sortOrder = 'desc' } = options;
        const skip = (page - 1) * limit;
        const [studyPlans, total] = await Promise.all([
            prisma.studyPlan.findMany({
                where: { userId },
                skip,
                take: limit,
                orderBy: { [sortBy]: sortOrder },
            }),
            prisma.studyPlan.count({ where: { userId } }),
        ]);
        return {
            studyPlans: studyPlans.map(plan => ({
                ...plan,
                days: JSON.parse(plan.days),
                settings: JSON.parse(plan.settings),
            })),
            pagination: {
                page,
                limit,
                total,
                pages: Math.ceil(total / limit),
            },
        };
    }
    /**
     * Complete a task and update progress
     */
    async completeTask(userId, planId, taskId, data) {
        const studyPlan = await this.getStudyPlan(userId, planId);
        const days = [...studyPlan.days];
        let taskFound = false;
        let completedMinutes = 0;
        // Find and update the task
        for (const day of days) {
            const taskIndex = day.tasks.findIndex(task => task.id === taskId);
            if (taskIndex !== -1) {
                const task = day.tasks[taskIndex];
                task.status = 'completed';
                task.actualMinutes = data.actualMinutes || task.estimatedMinutes;
                completedMinutes = task.actualMinutes;
                day.completedMinutes += completedMinutes;
                taskFound = true;
                break;
            }
        }
        if (!taskFound) {
            throw new Error('Task not found in study plan');
        }
        // Update study plan in database
        const updatedPlan = await prisma.studyPlan.update({
            where: { id: planId },
            data: {
                days: JSON.stringify(days),
                completedMinutes: studyPlan.completedMinutes + completedMinutes,
                updatedAt: new Date(),
            }
        });
        // Record analytics event
        await prisma.analyticsEvent.create({
            data: {
                userId,
                eventType: 'task_completed',
                eventData: {
                    planId,
                    taskId,
                    actualMinutes: data.actualMinutes,
                    difficulty: data.difficulty,
                    notes: data.notes,
                },
            },
        });
        return {
            ...updatedPlan,
            days,
            settings: JSON.parse(updatedPlan.settings),
        };
    }
    /**
     * Update task status or details
     */
    async updateTask(userId, planId, taskId, updates) {
        const studyPlan = await this.getStudyPlan(userId, planId);
        const days = [...studyPlan.days];
        let taskFound = false;
        // Find and update the task
        for (const day of days) {
            const taskIndex = day.tasks.findIndex(task => task.id === taskId);
            if (taskIndex !== -1) {
                const task = day.tasks[taskIndex];
                if (updates.status)
                    task.status = updates.status;
                if (updates.estimatedMinutes)
                    task.estimatedMinutes = updates.estimatedMinutes;
                if (updates.actualMinutes !== undefined)
                    task.actualMinutes = updates.actualMinutes;
                // Update day totals if task was completed/uncompleted
                if (updates.status === 'completed' && task.status !== 'completed') {
                    day.completedMinutes += task.actualMinutes || task.estimatedMinutes;
                }
                else if (updates.status !== 'completed' && task.status === 'completed') {
                    day.completedMinutes -= task.actualMinutes || task.estimatedMinutes;
                }
                taskFound = true;
                break;
            }
        }
        if (!taskFound) {
            throw new Error('Task not found in study plan');
        }
        // Update study plan in database
        const updatedPlan = await prisma.studyPlan.update({
            where: { id: planId },
            data: {
                days: JSON.stringify(days),
                updatedAt: new Date(),
            }
        });
        return {
            ...updatedPlan,
            days,
            settings: JSON.parse(updatedPlan.settings),
        };
    }
    /**
     * Export study plan in various formats
     */
    async exportStudyPlan(userId, planId, format, dateRange) {
        const studyPlan = await this.getStudyPlan(userId, planId);
        let days = studyPlan.days;
        // Filter by date range if provided
        if (dateRange) {
            days = days.filter(day => {
                const dayDate = new Date(day.date);
                return dayDate >= dateRange.startDate && dayDate <= dateRange.endDate;
            });
        }
        switch (format) {
            case 'json':
                return {
                    format: 'application/json',
                    filename: `study-plan-${studyPlan.name.replace(/\s+/g, '-').toLowerCase()}.json`,
                    data: JSON.stringify({
                        ...studyPlan,
                        days,
                        exportedAt: new Date().toISOString(),
                    }, null, 2),
                };
            case 'csv':
                const csvHeaders = ['Date', 'Task', 'Topic', 'Estimated Minutes', 'Status', 'Priority'];
                const csvRows = days.flatMap(day => day.tasks.map(task => [
                    day.date,
                    task.title,
                    task.topicId,
                    task.estimatedMinutes.toString(),
                    task.status,
                    task.priority.toString(),
                ]));
                const csvContent = [csvHeaders, ...csvRows]
                    .map(row => row.map(cell => `"${cell}"`).join(','))
                    .join('\n');
                return {
                    format: 'text/csv',
                    filename: `study-plan-${studyPlan.name.replace(/\s+/g, '-').toLowerCase()}.csv`,
                    data: csvContent,
                };
            case 'ical':
                const icalEvents = days.flatMap(day => day.tasks.map(task => {
                    const startTime = new Date(`${day.date}T09:00:00`);
                    const endTime = new Date(startTime.getTime() + task.estimatedMinutes * 60000);
                    return [
                        'BEGIN:VEVENT',
                        `UID:${task.id}@syllabyte.com`,
                        `DTSTART:${startTime.toISOString().replace(/[-:]/g, '').split('.')[0]}Z`,
                        `DTEND:${endTime.toISOString().replace(/[-:]/g, '').split('.')[0]}Z`,
                        `SUMMARY:${task.title}`,
                        `DESCRIPTION:${task.description}`,
                        `STATUS:${task.status.toUpperCase()}`,
                        'END:VEVENT',
                    ].join('\r\n');
                }));
                const icalContent = [
                    'BEGIN:VCALENDAR',
                    'VERSION:2.0',
                    'PRODID:-//SyllaByte//Study Plan//EN',
                    'CALSCALE:GREGORIAN',
                    ...icalEvents,
                    'END:VCALENDAR',
                ].join('\r\n');
                return {
                    format: 'text/calendar',
                    filename: `study-plan-${studyPlan.name.replace(/\s+/g, '-').toLowerCase()}.ics`,
                    data: icalContent,
                };
            default:
                throw new Error('Unsupported export format');
        }
    }
    /**
     * Update study plan details
     */
    async updateStudyPlan(userId, planId, updates) {
        const studyPlan = await prisma.studyPlan.findFirst({
            where: { id: planId, userId }
        });
        if (!studyPlan) {
            throw new Error('Study plan not found');
        }
        const updateData = {};
        if (updates.name)
            updateData.name = updates.name;
        if (updates.examDate !== undefined)
            updateData.examDate = updates.examDate;
        if (updates.settings)
            updateData.settings = JSON.stringify(updates.settings);
        const updatedPlan = await prisma.studyPlan.update({
            where: { id: planId },
            data: {
                ...updateData,
                updatedAt: new Date(),
            }
        });
        return {
            ...updatedPlan,
            days: JSON.parse(updatedPlan.days),
            settings: JSON.parse(updatedPlan.settings),
        };
    }
    /**
     * Delete a study plan
     */
    async deleteStudyPlan(userId, planId) {
        const studyPlan = await prisma.studyPlan.findFirst({
            where: { id: planId, userId }
        });
        if (!studyPlan) {
            throw new Error('Study plan not found');
        }
        await prisma.studyPlan.delete({
            where: { id: planId }
        });
        return { success: true };
    }
}
exports.StudyPlanService = StudyPlanService;
exports.studyPlanService = new StudyPlanService();
//# sourceMappingURL=studyPlanService.js.map