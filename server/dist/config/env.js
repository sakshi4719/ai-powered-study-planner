"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.env = void 0;
const zod_1 = require("zod");
const dotenv_1 = __importDefault(require("dotenv"));
dotenv_1.default.config();
const envSchema = zod_1.z.object({
    // Database
    DATABASE_URL: zod_1.z.string().url(),
    // JWT
    JWT_SECRET: zod_1.z.string().min(32),
    JWT_REFRESH_SECRET: zod_1.z.string().min(32),
    JWT_EXPIRES_IN: zod_1.z.string().default('15m'),
    JWT_REFRESH_EXPIRES_IN: zod_1.z.string().default('7d'),
    // Server
    PORT: zod_1.z.string().transform(Number).default('3001'),
    NODE_ENV: zod_1.z.enum(['development', 'production', 'test']).default('development'),
    // CORS
    CORS_ORIGIN: zod_1.z.string().url().default('http://localhost:5173'),
    // File Upload
    MAX_FILE_SIZE: zod_1.z.string().transform(Number).default('26214400'), // 25MB
    ALLOWED_FILE_TYPES: zod_1.z.string().default('application/pdf,text/plain,text/markdown,application/vnd.openxmlformats-officedocument.wordprocessingml.document'),
    // AWS S3
    AWS_REGION: zod_1.z.string().default('us-east-1'),
    AWS_ACCESS_KEY_ID: zod_1.z.string().optional(),
    AWS_SECRET_ACCESS_KEY: zod_1.z.string().optional(),
    S3_BUCKET_NAME: zod_1.z.string().optional(),
    S3_MOCK_MODE: zod_1.z.string().transform(val => val === 'true').default('true'),
    // Redis
    REDIS_URL: zod_1.z.string().default('redis://localhost:6379'),
    // External Services
    ML_API_URL: zod_1.z.string().url().optional(),
    ML_API_KEY: zod_1.z.string().optional(),
    ML_MOCK_MODE: zod_1.z.string().transform(val => val === 'true').default('true'),
    // Security Settings
    RATE_LIMIT_WINDOW_MS: zod_1.z.string().transform(Number).default('900000'), // 15 minutes
    RATE_LIMIT_MAX_REQUESTS: zod_1.z.string().transform(Number).default('100'),
    AUTH_RATE_LIMIT_MAX: zod_1.z.string().transform(Number).default('5'),
    UPLOAD_RATE_LIMIT_MAX: zod_1.z.string().transform(Number).default('10'),
    ADMIN_RATE_LIMIT_MAX: zod_1.z.string().transform(Number).default('20'),
    ENABLE_FILE_SECURITY_SCAN: zod_1.z.string().transform(val => val === 'true').default('true'),
    TRUST_PROXY: zod_1.z.string().transform(val => val === 'true').default('false'),
});
let env;
try {
    exports.env = env = envSchema.parse(process.env);
}
catch (error) {
    console.error('❌ Invalid environment variables:', error);
    process.exit(1);
}
//# sourceMappingURL=env.js.map