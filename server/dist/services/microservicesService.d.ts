export interface PythonScriptResult {
    stdout: string;
    stderr: string;
}
export declare class MicroservicesService {
    private static readonly MICROSERVICES_DIR;
    private static readonly TEMP_DIR;
    private static readonly PDF_NOTES_INPUT_DIR;
    static ensureDirectory(dirPath: string): Promise<void>;
    static executePythonScript(scriptPath: string, args: string[], workingDir: string): Promise<PythonScriptResult>;
    static parseSyllabusFromFile(filePath: string): Promise<string[]>;
    static hashPdfFiles(): Promise<void>;
    static mapTopicsToPages(syllabusJsonPath: string, pdfListPath: string): Promise<void>;
    static checkSyllabusExists(courseCode: string): Promise<boolean>;
    static getSyllabusPath(courseCode: string): string;
    static getTempDir(): string;
}
//# sourceMappingURL=microservicesService.d.ts.map