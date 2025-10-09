"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.resourceService = exports.ResourceService = void 0;
const crypto_1 = __importDefault(require("crypto"));
// Mock data store for development
let mockResources = [
    {
        id: '1',
        userId: 'user1',
        title: 'React Documentation',
        description: 'Official React documentation and guides',
        type: 'website',
        url: 'https://reactjs.org/docs',
        content: null,
        tags: ['react', 'documentation', 'frontend'],
        topicIds: ['topic1'],
        metadata: {},
        checksum: 'abc123',
        isPublic: true,
        createdAt: new Date('2024-01-01'),
        updatedAt: new Date('2024-01-01')
    },
    {
        id: '2',
        userId: 'user1',
        title: 'JavaScript Fundamentals',
        description: 'Core JavaScript concepts and examples',
        type: 'article',
        url: null,
        content: 'JavaScript is a programming language that enables interactive web pages...',
        tags: ['javascript', 'fundamentals', 'programming'],
        topicIds: ['topic2'],
        metadata: { wordCount: 1500 },
        checksum: 'def456',
        isPublic: false,
        createdAt: new Date('2024-01-02'),
        updatedAt: new Date('2024-01-02')
    }
];
let nextId = 3;
class ResourceService {
    // Create a new resource
    async createResource(userId, data) {
        const checksum = this.generateChecksum(data);
        // Check for duplicates if checksum exists
        if (checksum) {
            const existingResource = await this.findDuplicateResource(userId, checksum);
            if (existingResource) {
                throw new Error('Duplicate resource detected');
            }
        }
        const newResource = {
            id: (nextId++).toString(),
            userId,
            title: data.title,
            description: data.description || null,
            type: data.type,
            url: data.url || null,
            content: data.content || null,
            tags: data.tags || [],
            topicIds: data.topicIds || [],
            metadata: data.metadata || {},
            checksum,
            isPublic: data.isPublic || false,
            createdAt: new Date(),
            updatedAt: new Date()
        };
        mockResources.push(newResource);
        return newResource;
    }
    // Get resources with search and filtering
    async getResources(userId, query) {
        const { search, type, tags, topicIds, isPublic, page = 1, limit = 20, sortBy = 'createdAt', sortOrder = 'desc' } = query;
        let filteredResources = mockResources.filter(resource => resource.userId === userId);
        // Apply search filter
        if (search) {
            const searchLower = search.toLowerCase();
            filteredResources = filteredResources.filter(resource => resource.title.toLowerCase().includes(searchLower) ||
                resource.description?.toLowerCase().includes(searchLower) ||
                resource.content?.toLowerCase().includes(searchLower));
        }
        // Apply type filter
        if (type) {
            filteredResources = filteredResources.filter(resource => resource.type === type);
        }
        // Apply public/private filter
        if (isPublic !== undefined) {
            filteredResources = filteredResources.filter(resource => resource.isPublic === isPublic);
        }
        // Apply tags filter
        if (tags && tags.length > 0) {
            filteredResources = filteredResources.filter(resource => tags.some(tag => resource.tags.includes(tag)));
        }
        // Apply topics filter
        if (topicIds && topicIds.length > 0) {
            filteredResources = filteredResources.filter(resource => topicIds.some(topicId => resource.topicIds.includes(topicId)));
        }
        // Apply sorting
        filteredResources.sort((a, b) => {
            let aValue = a[sortBy];
            let bValue = b[sortBy];
            if (sortBy === 'createdAt' || sortBy === 'updatedAt') {
                aValue = new Date(aValue).getTime();
                bValue = new Date(bValue).getTime();
            }
            if (sortOrder === 'asc') {
                return aValue > bValue ? 1 : -1;
            }
            else {
                return aValue < bValue ? 1 : -1;
            }
        });
        // Apply pagination
        const total = filteredResources.length;
        const skip = (page - 1) * limit;
        const paginatedResources = filteredResources.slice(skip, skip + limit);
        return {
            resources: paginatedResources,
            pagination: {
                page,
                limit,
                total,
                totalPages: Math.ceil(total / limit)
            }
        };
    }
    // Get a single resource by ID
    async getResourceById(userId, resourceId) {
        const resource = mockResources.find(r => r.id === resourceId && (r.userId === userId || r.isPublic));
        return resource || null;
    }
    // Update a resource
    async updateResource(userId, resourceId, data) {
        const resourceIndex = mockResources.findIndex(r => r.id === resourceId && r.userId === userId);
        if (resourceIndex === -1) {
            throw new Error('Resource not found');
        }
        const existingResource = mockResources[resourceIndex];
        // Update checksum if content changed
        let checksum = existingResource.checksum;
        if (data.title || data.content || data.url) {
            const mergedData = { ...existingResource, ...data };
            checksum = this.generateChecksum(mergedData);
        }
        const updatedResource = {
            ...existingResource,
            ...data,
            tags: data.tags || existingResource.tags,
            topicIds: data.topicIds || existingResource.topicIds,
            metadata: data.metadata || existingResource.metadata,
            checksum,
            updatedAt: new Date()
        };
        mockResources[resourceIndex] = updatedResource;
        return updatedResource;
    }
    // Delete a resource
    async deleteResource(userId, resourceId) {
        const resourceIndex = mockResources.findIndex(r => r.id === resourceId && r.userId === userId);
        if (resourceIndex === -1) {
            throw new Error('Resource not found');
        }
        mockResources.splice(resourceIndex, 1);
    }
    // Bulk import resources
    async bulkImportResources(userId, data) {
        const { resources, skipDuplicates } = data;
        let created = 0;
        let skipped = 0;
        const errors = [];
        for (const resourceData of resources) {
            try {
                const checksum = this.generateChecksum(resourceData);
                if (skipDuplicates && checksum) {
                    const duplicate = await this.findDuplicateResource(userId, checksum);
                    if (duplicate) {
                        skipped++;
                        continue;
                    }
                }
                await this.createResource(userId, resourceData);
                created++;
            }
            catch (error) {
                errors.push(`Failed to create resource "${resourceData.title}": ${error instanceof Error ? error.message : 'Unknown error'}`);
            }
        }
        return { created, skipped, errors };
    }
    // Export resources
    async exportResources(userId, query) {
        const { format, includeContent, topicIds, tags } = query;
        let filteredResources = mockResources.filter(r => r.userId === userId);
        if (topicIds && topicIds.length > 0) {
            filteredResources = filteredResources.filter(resource => topicIds.some(topicId => resource.topicIds.includes(topicId)));
        }
        if (tags && tags.length > 0) {
            filteredResources = filteredResources.filter(resource => tags.some(tag => resource.tags.includes(tag)));
        }
        const exportData = filteredResources.map(resource => {
            const parsed = {
                id: resource.id,
                title: resource.title,
                description: resource.description,
                type: resource.type,
                url: resource.url,
                tags: resource.tags,
                topicIds: resource.topicIds,
                metadata: resource.metadata,
                isPublic: resource.isPublic,
                createdAt: resource.createdAt,
                updatedAt: resource.updatedAt
            };
            if (includeContent) {
                parsed.content = resource.content;
            }
            return parsed;
        });
        if (format === 'csv') {
            return this.convertToCSV(exportData);
        }
        return exportData;
    }
    // Associate resource with topics
    async associateWithTopics(userId, resourceId, topicIds) {
        const resourceIndex = mockResources.findIndex(r => r.id === resourceId && r.userId === userId);
        if (resourceIndex === -1) {
            throw new Error('Resource not found');
        }
        const resource = mockResources[resourceIndex];
        const updatedTopicIds = [...new Set([...resource.topicIds, ...topicIds])];
        const updatedResource = {
            ...resource,
            topicIds: updatedTopicIds,
            updatedAt: new Date()
        };
        mockResources[resourceIndex] = updatedResource;
        return updatedResource;
    }
    // Remove resource from topics
    async removeFromTopics(userId, resourceId, topicIds) {
        const resourceIndex = mockResources.findIndex(r => r.id === resourceId && r.userId === userId);
        if (resourceIndex === -1) {
            throw new Error('Resource not found');
        }
        const resource = mockResources[resourceIndex];
        const updatedTopicIds = resource.topicIds.filter(id => !topicIds.includes(id));
        const updatedResource = {
            ...resource,
            topicIds: updatedTopicIds,
            updatedAt: new Date()
        };
        mockResources[resourceIndex] = updatedResource;
        return updatedResource;
    }
    // Get resources by topic
    async getResourcesByTopic(userId, topicId) {
        return mockResources.filter(resource => resource.userId === userId && resource.topicIds.includes(topicId));
    }
    // Private helper methods
    generateChecksum(data) {
        const content = data.title + (data.content || '') + (data.url || '');
        if (!content.trim())
            return null;
        return crypto_1.default
            .createHash('sha256')
            .update(content.toLowerCase().trim())
            .digest('hex');
    }
    async findDuplicateResource(userId, checksum) {
        return mockResources.find(r => r.userId === userId && r.checksum === checksum) || null;
    }
    convertToCSV(data) {
        if (data.length === 0)
            return '';
        const headers = Object.keys(data[0]);
        const csvRows = [headers.join(',')];
        for (const row of data) {
            const values = headers.map(header => {
                const value = row[header];
                if (Array.isArray(value)) {
                    return `"${value.join(';')}"`;
                }
                if (typeof value === 'object' && value !== null) {
                    return `"${JSON.stringify(value).replace(/"/g, '""')}"`;
                }
                return `"${String(value).replace(/"/g, '""')}"`;
            });
            csvRows.push(values.join(','));
        }
        return csvRows.join('\n');
    }
}
exports.ResourceService = ResourceService;
exports.resourceService = new ResourceService();
//# sourceMappingURL=resourceService.js.map