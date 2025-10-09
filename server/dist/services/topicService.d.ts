import { CreateTopicRequest, UpdateTopicRequest, TopicQueryParams, TopicNotesRequest } from '../schemas/topic';
export interface TopicWithRelations {
    id: string;
    userId: string;
    title: string;
    description: string | null;
    subtopics: string[];
    confidence: number;
    estimatedMinutes: number;
    masteryLevel: number;
    prerequisites: string[];
    resources: any[];
    userNotes: string | null;
    createdAt: Date;
    updatedAt: Date;
}
export interface TopicListResponse {
    topics: TopicWithRelations[];
    pagination: {
        page: number;
        limit: number;
        total: number;
        totalPages: number;
        hasNext: boolean;
        hasPrev: boolean;
    };
}
export declare class TopicService {
    /**
     * Get topics with pagination and filtering
     */
    getTopics(userId: string, params: TopicQueryParams): Promise<TopicListResponse>;
    /**
     * Get topic by ID
     */
    getTopicById(userId: string, topicId: string): Promise<TopicWithRelations>;
    /**
     * Create a new topic
     */
    createTopic(userId: string, data: CreateTopicRequest): Promise<TopicWithRelations>;
    /**
     * Update topic
     */
    updateTopic(userId: string, topicId: string, data: UpdateTopicRequest): Promise<TopicWithRelations>;
    /**
     * Delete topic
     */
    deleteTopic(userId: string, topicId: string): Promise<void>;
    /**
     * Update topic notes
     */
    updateTopicNotes(userId: string, topicId: string, data: TopicNotesRequest): Promise<TopicWithRelations>;
    /**
     * Get topic relationships (prerequisites and dependents)
     */
    getTopicRelationships(userId: string, topicId: string): Promise<{
        topic: {
            id: string;
            title: string;
            confidence: number;
            masteryLevel: number;
        };
        prerequisites: {
            confidence: number;
            masteryLevel: number;
            id: string;
            title: string;
        }[];
        dependents: {
            confidence: number;
            masteryLevel: number;
            id: string;
            title: string;
        }[];
    }>;
    /**
     * Get topic statistics
     */
    getTopicStats(userId: string): Promise<{
        totalTopics: number;
        masteredTopics: number;
        averageConfidence: number;
        averageMastery: number;
        totalEstimatedMinutes: number;
        averageEstimatedMinutes: number;
    }>;
}
//# sourceMappingURL=topicService.d.ts.map