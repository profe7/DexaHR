export declare function readPageLimit(value?: unknown): number;
export declare function readCursorId(value: unknown): number;
export declare function makePage<T>(rows: T[], limit: number, cursorFor: (row: T) => string): {
    items: T[];
    nextCursor: string | null;
};
