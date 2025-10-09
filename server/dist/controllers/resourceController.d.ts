import { Response } from 'express';
import { AuthenticatedRequest } from '../middleware/auth';
export declare class ResourceController {
    getResources(req: AuthenticatedRequest, res: Response): Promise<void>;
    getResourceById(req: AuthenticatedRequest, res: Response): Promise<Response<any, Record<string, any>> | undefined>;
    createResource(req: AuthenticatedRequest, res: Response): Promise<Response<any, Record<string, any>> | undefined>;
    updateResource(req: AuthenticatedRequest, res: Response): Promise<Response<any, Record<string, any>> | undefined>;
    deleteResource(req: AuthenticatedRequest, res: Response): Promise<Response<any, Record<string, any>> | undefined>;
    bulkImportResources(req: AuthenticatedRequest, res: Response): Promise<void>;
    exportResources(req: AuthenticatedRequest, res: Response): Promise<void>;
    associateWithTopics(req: AuthenticatedRequest, res: Response): Promise<Response<any, Record<string, any>> | undefined>;
    removeFromTopics(req: AuthenticatedRequest, res: Response): Promise<Response<any, Record<string, any>> | undefined>;
    getResourcesByTopic(req: AuthenticatedRequest, res: Response): Promise<void>;
}
export declare const resourceController: ResourceController;
//# sourceMappingURL=resourceController.d.ts.map