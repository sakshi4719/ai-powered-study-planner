import { Request, Response, NextFunction } from 'express';
/**
 * Calculate file hash for integrity checking
 */
export declare const calculateFileHash: (buffer: Buffer) => string;
/**
 * File security scanning middleware
 */
export declare const fileSecurityScan: (req: Request, res: Response, next: NextFunction) => Promise<void | Response<any, Record<string, any>>>;
/**
 * Quarantine suspicious files
 */
export declare const quarantineFile: (fileHash: string, reason: string) => void;
declare global {
    namespace Express {
        interface Request {
            fileSecurityMetadata?: {
                hash: string;
                scannedAt: Date;
                scanResults: {
                    signatureCheck: string;
                    contentScan: string;
                    extensionValidation: string;
                };
            };
        }
    }
}
//# sourceMappingURL=fileSecurityScan.d.ts.map