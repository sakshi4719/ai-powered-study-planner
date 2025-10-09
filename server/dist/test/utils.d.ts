import { Express } from 'express';
export declare class TestHelper {
    private app;
    constructor(app: Express);
    authenticatedRequest(method: 'get' | 'post' | 'put' | 'delete', url: string, token?: string): Promise<import("superagent/lib/node/response")>;
    createTestUser(userData: {
        name: string;
        email: string;
        password: string;
    }): Promise<{
        name: string;
        email: string;
        password: string;
        id: string;
    }>;
    cleanup(): Promise<void>;
}
export declare const createTestHelper: (app: Express) => TestHelper;
export declare function createTestUser(userData?: {
    name?: string;
    email?: string;
    password?: string;
}): Promise<{
    name: string;
    email: string;
    id: string;
    passwordHash: string;
    emailVerified: boolean;
    preferences: import("@prisma/client/runtime/library").JsonValue;
    createdAt: Date;
    updatedAt: Date;
}>;
export declare function getAuthToken(user: {
    id: string;
    email: string;
}): string;
export declare function cleanupTestData(userId: string): Promise<void>;
//# sourceMappingURL=utils.d.ts.map