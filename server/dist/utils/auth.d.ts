export interface TokenPayload {
    userId: string;
    email: string;
    type: 'access' | 'refresh' | 'email_verification' | 'password_reset';
}
export interface AuthTokens {
    accessToken: string;
    refreshToken: string;
}
/**
 * Hash a password using bcrypt
 */
export declare function hashPassword(password: string): Promise<string>;
/**
 * Verify a password against its hash
 */
export declare function verifyPassword(password: string, hash: string): Promise<boolean>;
/**
 * Generate JWT access and refresh tokens
 */
export declare function generateTokens(userId: string, email: string): AuthTokens;
/**
 * Verify and decode an access token
 */
export declare function verifyAccessToken(token: string): TokenPayload;
/**
 * Verify and decode a refresh token
 */
export declare function verifyRefreshToken(token: string): TokenPayload;
/**
 * Generate email verification token
 */
export declare function generateEmailVerificationToken(userId: string, email: string): string;
/**
 * Verify email verification token
 */
export declare function verifyEmailVerificationToken(token: string): TokenPayload;
/**
 * Generate password reset token
 */
export declare function generatePasswordResetToken(userId: string, email: string): string;
/**
 * Verify password reset token
 */
export declare function verifyPasswordResetToken(token: string): TokenPayload;
//# sourceMappingURL=auth.d.ts.map