import { Request, Response } from 'express';
interface ParseSyllabusRequest extends Request {
    file?: Express.Multer.File;
}
interface MapTopicsRequest extends Request {
    body: {
        course_code: string;
        pdf_hashes: string[];
    };
}
export declare const parseSyllabus: (req: ParseSyllabusRequest, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
export declare const hashPdfNotes: (req: Request, res: Response) => Promise<void>;
export declare const mapSyllabusTopics: (req: MapTopicsRequest, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
export {};
//# sourceMappingURL=microservicesController.d.ts.map