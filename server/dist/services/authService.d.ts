import { AuthTokens } from '../utils/auth';
import { RegisterRequest, LoginRequest, ForgotPasswordRequest, ResetPasswordRequest } from '../schemas/auth';
export interface AuthResponse {
    user: {
        id: string;
        name: string;
        email: string;
        emailVerified: boolean;
    };
    tokens: AuthTokens;
}
export declare class AuthService {
    /**
     * Register a new user
     */
    register(data: RegisterRequest): Promise<AuthResponse>;
    /**
     * Login user
     */
    login(data: LoginRequest): Promise<AuthResponse>;
    /**
     * Refresh access token
     */
    refreshToken(refreshToken: string): Promise<AuthTokens>;
    /**
     * Verify email address
     */
    verifyEmail(token: string): Promise<void>;
    /**
     * Send password reset email
     */
    forgotPassword(data: ForgotPasswordRequest): Promise<void>;
    /**
     * Reset password
     */
    resetPassword(data: ResetPasswordRequest): Promise<void>;
    /**
     * Get user by ID
     */
    getUserById(userId: string): Promise<{
        name: string;
        email: string;
        id: string;
        emailVerified: boolean;
        preferences: import("@prisma/client/runtime/library").JsonValue;
        createdAt: Date;
        updatedAt: Date;
    }>;
}
//# sourceMappingURL=authService.d.ts.map