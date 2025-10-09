import { Request, Response, NextFunction } from 'express';
declare global {
    namespace Express {
        interface Request {
            user?: {
                id: string;
                userId: string;
                email: string;
            };
        }
    }
}
export interface AuthenticatedRequest extends Request {
    user: {
        id: string;
        userId: string;
        email: string;
    };
}
/**
 * Authentication middleware to protect routes
 */
export declare function authenticateToken(req: Request, res: Response, next: NextFunction): Response<any, Record<string, any>> | undefined;
/**
 * Optional authentication middleware - doesn't fail if no token provided
 */
export declare function optionalAuth(req: Request, res: Response, next: NextFunction): void;
//# sourceMappingURL=auth.d.ts.map