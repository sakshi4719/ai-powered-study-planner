import { CreateResourceRequest, UpdateResourceRequest, ResourceQuery, BulkImportResourceRequest, ResourceExportRequest } from '../schemas/resource';
interface Resource {
    id: string;
    userId: string;
    title: string;
    description: string | null;
    type: string;
    url: string | null;
    content: string | null;
    tags: string[];
    topicIds: string[];
    metadata: Record<string, any>;
    checksum: string | null;
    isPublic: boolean;
    createdAt: Date;
    updatedAt: Date;
    user?: {
        id: string;
        name: string;
        email: string;
    };
}
export declare class ResourceService {
    createResource(userId: string, data: CreateResourceRequest): Promise<Resource>;
    getResources(userId: string, query: ResourceQuery): Promise<{
        resources: Resource[];
        pagination: {
            page: number;
            limit: number;
            total: number;
            totalPages: number;
        };
    }>;
    getResourceById(userId: string, resourceId: string): Promise<Resource | null>;
    updateResource(userId: string, resourceId: string, data: UpdateResourceRequest): Promise<Resource>;
    deleteResource(userId: string, resourceId: string): Promise<void>;
    bulkImportResources(userId: string, data: BulkImportResourceRequest): Promise<{
        created: number;
        skipped: number;
        errors: string[];
    }>;
    exportResources(userId: string, query: ResourceExportRequest): Promise<string | any[]>;
    associateWithTopics(userId: string, resourceId: string, topicIds: string[]): Promise<Resource>;
    removeFromTopics(userId: string, resourceId: string, topicIds: string[]): Promise<Resource>;
    getResourcesByTopic(userId: string, topicId: string): Promise<Resource[]>;
    private generateChecksum;
    private findDuplicateResource;
    private convertToCSV;
}
export declare const resourceService: ResourceService;
export {};
//# sourceMappingURL=resourceService.d.ts.map