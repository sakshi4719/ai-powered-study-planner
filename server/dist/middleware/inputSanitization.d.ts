import { Request, Response, NextFunction } from 'express';
/**
 * Sanitize HTML content to prevent XSS attacks
 */
export declare const sanitizeHTML: (input: string) => string;
/**
 * Sanitize plain text input to remove potentially dangerous characters
 */
export declare const sanitizeText: (input: string) => string;
/**
 * Middleware to sanitize request body, query, and params
 */
export declare const sanitizeInput: (req: Request, res: Response, next: NextFunction) => void;
/**
 * Middleware specifically for HTML content sanitization
 */
export declare const sanitizeHTMLInput: (req: Request, res: Response, next: NextFunction) => void;
/**
 * Validate file upload parameters
 */
export declare const validateFileUpload: (req: Request, res: Response, next: NextFunction) => Response<any, Record<string, any>> | undefined;
/**
 * Validate and sanitize search queries
 */
export declare const validateSearchQuery: (req: Request, res: Response, next: NextFunction) => Response<any, Record<string, any>> | undefined;
/**
 * Enhanced request validation middleware
 * Validates request structure and prevents common attacks
 */
export declare const validateRequest: (req: Request, res: Response, next: NextFunction) => Response<any, Record<string, any>> | undefined;
//# sourceMappingURL=inputSanitization.d.ts.map