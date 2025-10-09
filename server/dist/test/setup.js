"use strict";
// Jest setup file for backend tests
Object.defineProperty(exports, "__esModule", { value: true });
// Custom matcher for checking if value is one of several options
expect.extend({
    toBeOneOf(received, expected) {
        const pass = expected.includes(received);
        if (pass) {
            return {
                message: () => `expected ${received} not to be one of ${expected.join(', ')}`,
                pass: true,
            };
        }
        else {
            return {
                message: () => `expected ${received} to be one of ${expected.join(', ')}`,
                pass: false,
            };
        }
    },
});
// Clean up database after each test
afterEach(async () => {
    // Add cleanup logic here when needed
    // For now, we'll skip cleanup to avoid issues during development
});
// Close database connection after all tests
afterAll(async () => {
    // await prisma.$disconnect();
});
//# sourceMappingURL=setup.js.map