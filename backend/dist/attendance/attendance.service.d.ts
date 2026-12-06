import { Repository } from 'typeorm';
import { Attendance } from './attendance.entity';
export declare class AttendanceService {
    private readonly records;
    private readonly logger;
    private readonly bucket;
    private readonly storage;
    constructor(records: Repository<Attendance>);
    submit(employeeId: number, photo: Express.Multer.File): Promise<{
        id: number;
        employeeId: number;
        submittedAt: Date;
    }>;
    findAllForHr(): Promise<Attendance[]>;
    findPageForHr(limit: number, after: unknown): Promise<{
        items: Attendance[];
        nextCursor: string | null;
    }>;
    private findForHr;
    getPhotoForHr(id: number): Promise<import("@aws-sdk/client-s3").GetObjectCommandOutput>;
}
