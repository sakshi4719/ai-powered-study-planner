export declare function formatDuration(minutes: number): string;
export declare function formatDate(date: string | Date): string;
export declare function formatDateTime(date: string | Date): string;
export declare function calculateProgress(completed: number, total: number): number;
export declare function generateId(): string;
export declare function slugify(text: string): string;
export declare function truncateText(text: string, maxLength: number): string;
export declare function debounce<T extends (...args: any[]) => any>(func: T, wait: number): (...args: Parameters<T>) => void;
export declare function isValidEmail(email: string): boolean;
export declare function isValidPassword(password: string): boolean;
//# sourceMappingURL=index.d.ts.map