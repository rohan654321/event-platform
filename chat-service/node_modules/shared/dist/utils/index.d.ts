export declare class ApiError extends Error {
    statusCode: number;
    code?: string | undefined;
    constructor(statusCode: number, message: string, code?: string | undefined);
}
export declare const validateDto: (dto: any, data: any) => Promise<boolean>;
export declare const generateSlug: (text: string) => string;
export declare const formatCurrency: (amount: number, currency?: string) => string;
export declare const delay: (ms: number) => Promise<void>;
