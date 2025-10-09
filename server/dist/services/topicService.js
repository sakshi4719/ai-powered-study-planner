"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.TopicService = void 0;
const prisma_1 = require("../utils/prisma");
class TopicService {
    /**
     * Get topics with pagination and filtering
     */
    async getTopics(userId, params) {
        const { page, limit, search, sortBy, sortOrder, minConfidence, maxConfidence, minMastery, maxMastery, hasPrerequisites, tags } = params;
        // Build where clause
        const where = {
            userId,
            ...(search && {
                OR: [
                    { title: { contains: search, mode: 'insensitive' } },
                    { description: { contains: search, mode: 'insensitive' } }
                ]
            }),
            ...(minConfidence !== undefined && {
                confidence: { gte: minConfidence }
            }),
            ...(maxConfidence !== undefined && {
                confidence: { lte: maxConfidence }
            }),
            ...(minMastery !== undefined && {
                masteryLevel: { gte: minMastery }
            }),
            ...(maxMastery !== undefined && {
                masteryLevel: { lte: maxMastery }
            }),
            ...(hasPrerequisites !== undefined && {
                prerequisites: hasPrerequisites
                    ? { not: { equals: [] } }
                    : { equals: [] }
            })
        };
        // Build order by clause
        const orderBy = {
            [sortBy]: sortOrder
        };
        // Get total count
        const total = await prisma_1.prisma.topic.count({ where });
        // Get topics
        const topics = await prisma_1.prisma.topic.findMany({
            where,
            orderBy,
            skip: (page - 1) * limit,
            take: limit
        });
        // Transform data
        const transformedTopics = topics.map(topic => ({
            ...topic,
            confidence: Number(topic.confidence),
            masteryLevel: Number(topic.masteryLevel),
            subtopics: topic.subtopics,
            prerequisites: topic.prerequisites,
            resources: topic.resources
        }));
        // Filter by tags if provided (since we store resources as JSON)
        let filteredTopics = transformedTopics;
        if (tags && tags.length > 0) {
            filteredTopics = transformedTopics.filter(topic => {
                const topicTags = topic.resources.flatMap(resource => resource.tags || []);
                return tags.some(tag => topicTags.includes(tag));
            });
        }
        const totalPages = Math.ceil(total / limit);
        return {
            topics: filteredTopics,
            pagination: {
                page,
                limit,
                total,
                totalPages,
                hasNext: page < totalPages,
                hasPrev: page > 1
            }
        };
    }
    /**
     * Get topic by ID
     */
    async getTopicById(userId, topicId) {
        const topic = await prisma_1.prisma.topic.findFirst({
            where: {
                id: topicId,
                userId
            }
        });
        if (!topic) {
            throw new Error('Topic not found');
        }
        return {
            ...topic,
            confidence: Number(topic.confidence),
            masteryLevel: Number(topic.masteryLevel),
            subtopics: topic.subtopics,
            prerequisites: topic.prerequisites,
            resources: topic.resources
        };
    }
    /**
     * Create a new topic
     */
    async createTopic(userId, data) {
        const topic = await prisma_1.prisma.topic.create({
            data: {
                userId,
                title: data.title,
                description: data.description,
                subtopics: data.subtopics,
                confidence: data.confidence,
                estimatedMinutes: data.estimatedMinutes,
                masteryLevel: data.masteryLevel,
                prerequisites: data.prerequisites,
                resources: data.resources
            }
        });
        return {
            ...topic,
            confidence: Number(topic.confidence),
            masteryLevel: Number(topic.masteryLevel),
            subtopics: topic.subtopics,
            prerequisites: topic.prerequisites,
            resources: topic.resources
        };
    }
    /**
     * Update topic
     */
    async updateTopic(userId, topicId, data) {
        // Check if topic exists and belongs to user
        const existingTopic = await prisma_1.prisma.topic.findFirst({
            where: {
                id: topicId,
                userId
            }
        });
        if (!existingTopic) {
            throw new Error('Topic not found');
        }
        const topic = await prisma_1.prisma.topic.update({
            where: { id: topicId },
            data: {
                ...(data.title && { title: data.title }),
                ...(data.description !== undefined && { description: data.description }),
                ...(data.subtopics && { subtopics: data.subtopics }),
                ...(data.confidence !== undefined && { confidence: data.confidence }),
                ...(data.estimatedMinutes !== undefined && { estimatedMinutes: data.estimatedMinutes }),
                ...(data.masteryLevel !== undefined && { masteryLevel: data.masteryLevel }),
                ...(data.prerequisites && { prerequisites: data.prerequisites }),
                ...(data.resources && { resources: data.resources })
            }
        });
        return {
            ...topic,
            confidence: Number(topic.confidence),
            masteryLevel: Number(topic.masteryLevel),
            subtopics: topic.subtopics,
            prerequisites: topic.prerequisites,
            resources: topic.resources
        };
    }
    /**
     * Delete topic
     */
    async deleteTopic(userId, topicId) {
        // Check if topic exists and belongs to user
        const existingTopic = await prisma_1.prisma.topic.findFirst({
            where: {
                id: topicId,
                userId
            }
        });
        if (!existingTopic) {
            throw new Error('Topic not found');
        }
        await prisma_1.prisma.topic.delete({
            where: { id: topicId }
        });
    }
    /**
     * Update topic notes
     */
    async updateTopicNotes(userId, topicId, data) {
        // Check if topic exists and belongs to user
        const existingTopic = await prisma_1.prisma.topic.findFirst({
            where: {
                id: topicId,
                userId
            }
        });
        if (!existingTopic) {
            throw new Error('Topic not found');
        }
        const topic = await prisma_1.prisma.topic.update({
            where: { id: topicId },
            data: {
                userNotes: data.notes
            }
        });
        return {
            ...topic,
            confidence: Number(topic.confidence),
            masteryLevel: Number(topic.masteryLevel),
            subtopics: topic.subtopics,
            prerequisites: topic.prerequisites,
            resources: topic.resources
        };
    }
    /**
     * Get topic relationships (prerequisites and dependents)
     */
    async getTopicRelationships(userId, topicId) {
        const topic = await this.getTopicById(userId, topicId);
        // Get topics that have this topic as a prerequisite
        const dependents = await prisma_1.prisma.topic.findMany({
            where: {
                userId,
                prerequisites: {
                    array_contains: topicId
                }
            },
            select: {
                id: true,
                title: true,
                confidence: true,
                masteryLevel: true
            }
        });
        // Get prerequisite topics
        const prerequisites = await prisma_1.prisma.topic.findMany({
            where: {
                userId,
                id: {
                    in: topic.prerequisites
                }
            },
            select: {
                id: true,
                title: true,
                confidence: true,
                masteryLevel: true
            }
        });
        return {
            topic: {
                id: topic.id,
                title: topic.title,
                confidence: topic.confidence,
                masteryLevel: topic.masteryLevel
            },
            prerequisites: prerequisites.map(p => ({
                ...p,
                confidence: Number(p.confidence),
                masteryLevel: Number(p.masteryLevel)
            })),
            dependents: dependents.map(d => ({
                ...d,
                confidence: Number(d.confidence),
                masteryLevel: Number(d.masteryLevel)
            }))
        };
    }
    /**
     * Get topic statistics
     */
    async getTopicStats(userId) {
        const stats = await prisma_1.prisma.topic.aggregate({
            where: { userId },
            _count: { id: true },
            _avg: {
                confidence: true,
                masteryLevel: true,
                estimatedMinutes: true
            },
            _sum: {
                estimatedMinutes: true
            }
        });
        const masteredCount = await prisma_1.prisma.topic.count({
            where: {
                userId,
                masteryLevel: { gte: 0.8 }
            }
        });
        return {
            totalTopics: stats._count.id,
            masteredTopics: masteredCount,
            averageConfidence: Number(stats._avg.confidence) || 0,
            averageMastery: Number(stats._avg.masteryLevel) || 0,
            totalEstimatedMinutes: Number(stats._sum.estimatedMinutes) || 0,
            averageEstimatedMinutes: Number(stats._avg.estimatedMinutes) || 0
        };
    }
}
exports.TopicService = TopicService;
//# sourceMappingURL=topicService.js.map