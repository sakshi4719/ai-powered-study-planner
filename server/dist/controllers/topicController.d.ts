import { Request, Response } from 'express';
/**
 * Get topics with pagination and filtering
 */
export declare function getTopics(req: Request, res: Response): Promise<Response<any, Record<string, any>> | undefined>;
/**
 * Get topic by ID
 */
export declare function getTopicById(req: Request, res: Response): Promise<Response<any, Record<string, any>> | undefined>;
/**
 * Create a new topic
 */
export declare function createTopic(req: Request, res: Response): Promise<Response<any, Record<string, any>> | undefined>;
/**
 * Update topic
 */
export declare function updateTopic(req: Request, res: Response): Promise<Response<any, Record<string, any>> | undefined>;
/**
 * Delete topic
 */
export declare function deleteTopic(req: Request, res: Response): Promise<Response<any, Record<string, any>> | undefined>;
/**
 * Update topic notes
 */
export declare function updateTopicNotes(req: Request, res: Response): Promise<Response<any, Record<string, any>> | undefined>;
/**
 * Get topic relationships
 */
export declare function getTopicRelationships(req: Request, res: Response): Promise<Response<any, Record<string, any>> | undefined>;
/**
 * Get topic statistics
 */
export declare function getTopicStats(req: Request, res: Response): Promise<Response<any, Record<string, any>> | undefined>;
//# sourceMappingURL=topicController.d.ts.map