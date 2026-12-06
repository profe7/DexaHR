import { StreamableFile } from '@nestjs/common';
import type { AuthenticatedRequest } from '../auth/bearer-token.guard';
import { AttendanceService } from './attendance.service';
export declare class AttendanceController {
    private readonly attendance;
    constructor(attendance: AttendanceService);
    findAllForHr(): Promise<import("./attendance.entity").Attendance[]>;
    findPageForHr(limit: unknown, after: unknown): Promise<{
        items: import("./attendance.entity").Attendance[];
        nextCursor: string | null;
    }>;
    submit(request: AuthenticatedRequest, photo: Express.Multer.File): Promise<{
        id: number;
        employeeId: number;
        submittedAt: Date;
    }>;
    getPhotoForHr(id: number): Promise<StreamableFile>;
}
