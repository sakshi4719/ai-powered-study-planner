import { Request, Response, NextFunction } from 'express';
/**
 * Enhanced security headers middleware
 * Adds comprehensive security headers beyond what helmet provides
 */
export declare const securityHeaders: (req: Request, res: Response, next: NextFunction) => void;
/**
 * CORS configuration with enhanced security
 */
export declare const corsOptions: {
    origin: (origin: string | undefined, callback: (err: Error | null, allow?: boolean) => void) => void;
    credentials: boolean;
    methods: string[];
    allowedHeaders: string[];
    exposedHeaders: string[];
    maxAge: number;
};
/**
 * Request ID middleware
 * Adds unique request ID for tracking
 */
export declare const requestId: (req: Request, res: Response, next: NextFunction) => void;
/**
 * IP validation middleware
 * Blocks requests from known malicious IPs or patterns
 */
export declare const ipValidation: (req: Request, res: Response, next: NextFunction) => Response<any, Record<string, any>> | undefined;
/**
 * Enhanced security middleware for API endpoints
 * Adds additional protection layers
 */
export declare const apiSecurity: (req: Request, res: Response, next: NextFunction) => Response<any, Record<string, any>> | undefined;
//# sourceMappingURL=securityHeaders.d.ts.map