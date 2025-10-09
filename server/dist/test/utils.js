"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.createTestHelper = exports.TestHelper = void 0;
exports.createTestUser = createTestUser;
exports.getAuthToken = getAuthToken;
exports.cleanupTestData = cleanupTestData;
const supertest_1 = __importDefault(require("supertest"));
const client_1 = require("@prisma/client");
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const env_1 = require("@/config/env");
const prisma = new client_1.PrismaClient();
class TestHelper {
    app;
    constructor(app) {
        this.app = app;
    }
    // Helper method to make authenticated requests
    async authenticatedRequest(method, url, token) {
        const req = (0, supertest_1.default)(this.app)[method](url);
        if (token) {
            req.set('Authorization', `Bearer ${token}`);
        }
        return req;
    }
    // Helper method to create test user
    async createTestUser(userData) {
        // This would create a test user in the database
        // Implementation depends on your user model
        return {
            id: 'test-user-id',
            ...userData,
        };
    }
    // Helper method to clean up test data
    async cleanup() {
        // Clean up test data
        // Be careful with this in production!
        if (process.env.NODE_ENV === 'test') {
            // Add cleanup logic here
        }
    }
}
exports.TestHelper = TestHelper;
const createTestHelper = (app) => new TestHelper(app);
exports.createTestHelper = createTestHelper;
// Standalone helper functions for backward compatibility
async function createTestUser(userData) {
    const defaultData = {
        name: 'Test User',
        email: `test-${Date.now()}@example.com`,
        password: 'testpassword123',
    };
    const user = { ...defaultData, ...userData };
    const passwordHash = await bcryptjs_1.default.hash(user.password, 10);
    const createdUser = await prisma.user.create({
        data: {
            name: user.name,
            email: user.email,
            passwordHash,
            emailVerified: true,
        },
    });
    return createdUser;
}
function getAuthToken(user) {
    return jsonwebtoken_1.default.sign({ userId: user.id, email: user.email }, env_1.env.JWT_SECRET, { expiresIn: '1h' });
}
async function cleanupTestData(userId) {
    if (process.env.NODE_ENV === 'test') {
        // Clean up in reverse order of dependencies
        await prisma.analyticsEvent.deleteMany({ where: { userId } });
        await prisma.notification.deleteMany({ where: { userId } });
        await prisma.resource.deleteMany({ where: { userId } });
        await prisma.quiz.deleteMany({ where: { userId } });
        await prisma.studyPlan.deleteMany({ where: { userId } });
        await prisma.topic.deleteMany({ where: { userId } });
        await prisma.file.deleteMany({ where: { userId } });
        await prisma.userSubject.deleteMany({ where: { userId } });
        await prisma.user.delete({ where: { id: userId } });
    }
}
//# sourceMappingURL=utils.js.map