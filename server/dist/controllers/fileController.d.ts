import { Request, Response } from 'express';
export declare const fileController: {
    generateSignedUrl(req: Request, res: Response): Promise<void>;
    uploadFile(req: Request, res: Response): Promise<Response<any, Record<string, any>> | undefined>;
    getFile(req: Request, res: Response): Promise<Response<any, Record<string, any>> | undefined>;
    getUserFiles(req: Request, res: Response): Promise<void>;
    deleteFile(req: Request, res: Response): Promise<void>;
    getJobStatus(req: Request, res: Response): Promise<Response<any, Record<string, any>> | undefined>;
    getQueueStats(req: Request, res: Response): Promise<void>;
};
export declare const uploadMiddleware: import("express").RequestHandler<import("express-serve-static-core").ParamsDictionary, any, any, import("qs").ParsedQs, Record<string, any>>;
//# sourceMappingURL=fileController.d.ts.map