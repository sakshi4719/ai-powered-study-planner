"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.hashPassword = hashPassword;
exports.verifyPassword = verifyPassword;
exports.generateTokens = generateTokens;
exports.verifyAccessToken = verifyAccessToken;
exports.verifyRefreshToken = verifyRefreshToken;
exports.generateEmailVerificationToken = generateEmailVerificationToken;
exports.verifyEmailVerificationToken = verifyEmailVerificationToken;
exports.generatePasswordResetToken = generatePasswordResetToken;
exports.verifyPasswordResetToken = verifyPasswordResetToken;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const env_1 = require("../config/env");
/**
 * Hash a password using bcrypt
 */
async function hashPassword(password) {
    const saltRounds = 12;
    return bcryptjs_1.default.hash(password, saltRounds);
}
/**
 * Verify a password against its hash
 */
async function verifyPassword(password, hash) {
    return bcryptjs_1.default.compare(password, hash);
}
/**
 * Generate JWT access and refresh tokens
 */
function generateTokens(userId, email) {
    const accessPayload = {
        userId,
        email,
        type: 'access'
    };
    const refreshPayload = {
        userId,
        email,
        type: 'refresh'
    };
    const accessToken = jsonwebtoken_1.default.sign(accessPayload, env_1.env.JWT_SECRET, { expiresIn: env_1.env.JWT_EXPIRES_IN });
    const refreshToken = jsonwebtoken_1.default.sign(refreshPayload, env_1.env.JWT_REFRESH_SECRET, { expiresIn: env_1.env.JWT_REFRESH_EXPIRES_IN });
    return { accessToken, refreshToken };
}
/**
 * Verify and decode an access token
 */
function verifyAccessToken(token) {
    try {
        const decoded = jsonwebtoken_1.default.verify(token, env_1.env.JWT_SECRET, {
            issuer: 'syllabyte-api',
            audience: 'syllabyte-client'
        });
        if (decoded.type !== 'access') {
            throw new Error('Invalid token type');
        }
        return decoded;
    }
    catch (error) {
        throw new Error('Invalid or expired access token');
    }
}
/**
 * Verify and decode a refresh token
 */
function verifyRefreshToken(token) {
    try {
        const decoded = jsonwebtoken_1.default.verify(token, env_1.env.JWT_REFRESH_SECRET, {
            issuer: 'syllabyte-api',
            audience: 'syllabyte-client'
        });
        if (decoded.type !== 'refresh') {
            throw new Error('Invalid token type');
        }
        return decoded;
    }
    catch (error) {
        throw new Error('Invalid or expired refresh token');
    }
}
/**
 * Generate email verification token
 */
function generateEmailVerificationToken(userId, email) {
    const payload = {
        userId,
        email,
        type: 'email_verification'
    };
    return jsonwebtoken_1.default.sign(payload, env_1.env.JWT_SECRET, {
        expiresIn: '24h',
        issuer: 'syllabyte-api',
        audience: 'syllabyte-client'
    });
}
/**
 * Verify email verification token
 */
function verifyEmailVerificationToken(token) {
    try {
        const decoded = jsonwebtoken_1.default.verify(token, env_1.env.JWT_SECRET, {
            issuer: 'syllabyte-api',
            audience: 'syllabyte-client'
        });
        if (decoded.type !== 'email_verification') {
            throw new Error('Invalid token type');
        }
        return decoded;
    }
    catch (error) {
        throw new Error('Invalid or expired email verification token');
    }
}
/**
 * Generate password reset token
 */
function generatePasswordResetToken(userId, email) {
    const payload = {
        userId,
        email,
        type: 'password_reset'
    };
    return jsonwebtoken_1.default.sign(payload, env_1.env.JWT_SECRET, {
        expiresIn: '1h',
        issuer: 'syllabyte-api',
        audience: 'syllabyte-client'
    });
}
/**
 * Verify password reset token
 */
function verifyPasswordResetToken(token) {
    try {
        const decoded = jsonwebtoken_1.default.verify(token, env_1.env.JWT_SECRET, {
            issuer: 'syllabyte-api',
            audience: 'syllabyte-client'
        });
        if (decoded.type !== 'password_reset') {
            throw new Error('Invalid token type');
        }
        return decoded;
    }
    catch (error) {
        throw new Error('Invalid or expired password reset token');
    }
}
//# sourceMappingURL=auth.js.map