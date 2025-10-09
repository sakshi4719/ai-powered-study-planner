import { Request, Response } from 'express';
/**
 * Import curriculum from PDF data
 */
export declare function importCurriculum(req: Request, res: Response): Promise<Response<any, Record<string, any>> | undefined>;
/**
 * Get all subjects
 */
export declare function getAllSubjects(req: Request, res: Response): Promise<Response<any, Record<string, any>> | undefined>;
/**
 * Get subject by ID
 */
export declare function getSubjectById(req: Request, res: Response): Promise<Response<any, Record<string, any>> | undefined>;
/**
 * Enroll user in subject
 */
export declare function enrollInSubject(req: Request, res: Response): Promise<Response<any, Record<string, any>> | undefined>;
/**
 * Get user's enrolled subjects
 */
export declare function getUserSubjects(req: Request, res: Response): Promise<Response<any, Record<string, any>> | undefined>;
/**
 * Update user progress in subject
 */
export declare function updateProgress(req: Request, res: Response): Promise<Response<any, Record<string, any>> | undefined>;
/**
 * Search subjects
 */
export declare function searchSubjects(req: Request, res: Response): Promise<Response<any, Record<string, any>> | undefined>;
//# sourceMappingURL=curriculumController.d.ts.map