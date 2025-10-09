"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.app = void 0;
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const helmet_1 = __importDefault(require("helmet"));
const env_1 = require("@/config/env");
const health_1 = require("@/routes/health");
const auth_1 = __importDefault(require("@/routes/auth"));
const curriculum_1 = __importDefault(require("@/routes/curriculum"));
const admin_1 = __importDefault(require("@/routes/admin"));
const files_1 = __importDefault(require("@/routes/files"));
const topics_1 = __importDefault(require("@/routes/topics"));
const studyPlan_1 = __importDefault(require("@/routes/studyPlan"));
const quiz_1 = __importDefault(require("@/routes/quiz"));
const analytics_1 = __importDefault(require("@/routes/analytics"));
const resources_1 = __importDefault(require("@/routes/resources"));
const dashboard_1 = __importDefault(require("@/routes/dashboard"));
const profile_1 = __importDefault(require("@/routes/profile"));
const analysis_1 = require("@/routes/analysis");
const microservices_1 = __importDefault(require("@/routes/microservices"));
const errorHandler_1 = require("@/middleware/errorHandler");
const requestLogger_1 = require("@/middleware/requestLogger");
const rateLimiting_1 = require("@/middleware/rateLimiting");
const inputSanitization_1 = require("@/middleware/inputSanitization");
const securityHeaders_1 = require("@/middleware/securityHeaders");
const app = (0, express_1.default)();
exports.app = app;
// Trust proxy if behind reverse proxy (for rate limiting and IP detection)
if (env_1.env.TRUST_PROXY) {
    app.set('trust proxy', 1);
}
// Core security middleware (applied first)
app.use(securityHeaders_1.requestId);
app.use(securityHeaders_1.ipValidation);
app.use((0, helmet_1.default)({
    contentSecurityPolicy: false, // We'll handle this with our custom middleware
    crossOriginEmbedderPolicy: false, // We'll handle this with our custom middleware
}));
app.use(securityHeaders_1.securityHeaders);
app.use((0, cors_1.default)(securityHeaders_1.corsOptions));
// Enhanced API security
app.use(securityHeaders_1.apiSecurity);
// Rate limiting middleware
app.use(rateLimiting_1.generalRateLimit);
app.use(rateLimiting_1.speedLimiter);
// Body parsing middleware with size limits
app.use(express_1.default.json({
    limit: '10mb',
    verify: (req, res, buf) => {
        // Store raw body for signature verification if needed
        req.rawBody = buf;
    }
}));
app.use(express_1.default.urlencoded({ extended: true, limit: '10mb' }));
// Input validation and sanitization
app.use(inputSanitization_1.validateRequest);
app.use(inputSanitization_1.sanitizeInput);
// Request logging (after security middleware)
app.use(requestLogger_1.requestLogger);
// Routes with specific rate limiting
app.use('/api/health', health_1.healthRouter);
app.use('/api/auth', rateLimiting_1.authRateLimit, auth_1.default);
app.use('/api/curriculum', curriculum_1.default);
app.use('/api/admin', rateLimiting_1.adminRateLimit, admin_1.default);
app.use('/api/files', rateLimiting_1.uploadRateLimit, files_1.default);
app.use('/api/topics', inputSanitization_1.validateSearchQuery, topics_1.default);
app.use('/api/plan', studyPlan_1.default);
app.use('/api/quiz', quiz_1.default);
app.use('/api/analytics', analytics_1.default);
app.use('/api/resources', inputSanitization_1.validateSearchQuery, resources_1.default);
app.use('/api/dashboard', dashboard_1.default);
app.use('/api/profile', profile_1.default);
app.use('/api', analysis_1.analysisRoutes);
app.use('/api', rateLimiting_1.uploadRateLimit, microservices_1.default);
// Global error handler
app.use(errorHandler_1.errorHandler);
// 404 handler
app.use('*', (req, res) => {
    res.status(404).json({
        success: false,
        error: {
            code: 'NOT_FOUND',
            message: 'Route not found',
            timestamp: new Date().toISOString(),
        },
    });
});
//# sourceMappingURL=app.js.map