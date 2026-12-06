"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
var AttendanceService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.AttendanceService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const client_s3_1 = require("@aws-sdk/client-s3");
const node_crypto_1 = require("node:crypto");
const typeorm_2 = require("typeorm");
const attendance_entity_1 = require("./attendance.entity");
const app_error_1 = require("../common/errors/app-error");
const pagination_1 = require("../common/pagination");
function readAttendanceCursor(value) {
    if (typeof value !== 'string') {
        throw new app_error_1.AppError('INVALID_PAGE_CURSOR');
    }
    const [timestamp, cursorId, extra] = value.split('|');
    const submittedAt = new Date(timestamp);
    if (extra !== undefined ||
        timestamp.length !== 24 ||
        Number.isNaN(submittedAt.getTime()) ||
        submittedAt.toISOString() !== timestamp) {
        throw new app_error_1.AppError('INVALID_PAGE_CURSOR');
    }
    return { submittedAt, id: (0, pagination_1.readCursorId)(cursorId) };
}
let AttendanceService = AttendanceService_1 = class AttendanceService {
    records;
    logger = new common_1.Logger(AttendanceService_1.name);
    bucket = process.env.S3_BUCKET;
    storage = new client_s3_1.S3Client({
        endpoint: process.env.S3_ENDPOINT,
        region: process.env.AWS_REGION,
        forcePathStyle: true,
    });
    constructor(records) {
        this.records = records;
    }
    async submit(employeeId, photo) {
        const photoKey = `employees/${employeeId}/${(0, node_crypto_1.randomUUID)()}`;
        try {
            await this.storage.send(new client_s3_1.PutObjectCommand({
                Bucket: this.bucket,
                Key: photoKey,
                Body: photo.buffer,
                ContentType: 'application/octet-stream',
            }));
        }
        catch (error) {
            this.logger.error(`Photo upload failed for ${photoKey}`, error instanceof Error ? error.stack : undefined);
            throw new app_error_1.AppError('ATTENDANCE_PHOTO_UPLOAD_FAILED');
        }
        const attendance = this.records.create({
            employee: { id: employeeId },
            photoKey,
        });
        try {
            const saved = await this.records.save(attendance);
            return { id: saved.id, employeeId, submittedAt: saved.submittedAt };
        }
        catch (error) {
            if (error instanceof typeorm_2.QueryFailedError &&
                'code' in error.driverError &&
                error.driverError.code === 'ER_NO_REFERENCED_ROW_2') {
                try {
                    await this.storage.send(new client_s3_1.DeleteObjectCommand({ Bucket: this.bucket, Key: photoKey }));
                }
                catch (cleanupError) {
                    this.logger.error(`Photo cleanup failed for ${photoKey}`, cleanupError instanceof Error ? cleanupError.stack : undefined);
                }
                throw new app_error_1.AppError('EMPLOYEE_NOT_FOUND');
            }
            this.logger.error(`Check the attendance row and photo for ${photoKey}`, error instanceof Error ? error.stack : undefined);
            throw new app_error_1.AppError('ATTENDANCE_SAVE_FAILED');
        }
    }
    findAllForHr() {
        return this.findForHr();
    }
    async findPageForHr(limit, after) {
        const cursor = after === undefined ? undefined : readAttendanceCursor(after);
        const rows = await this.findForHr({
            take: limit + 1,
            where: cursor && [
                { submittedAt: (0, typeorm_2.LessThan)(cursor.submittedAt) },
                { submittedAt: cursor.submittedAt, id: (0, typeorm_2.LessThan)(cursor.id) },
            ],
        });
        return (0, pagination_1.makePage)(rows, limit, (row) => `${row.submittedAt.toISOString()}|${row.id}`);
    }
    findForHr(page = {}) {
        return this.records.find({
            relations: { employee: true },
            select: {
                id: true,
                submittedAt: true,
                employee: { id: true, fullName: true },
            },
            order: { submittedAt: 'DESC', id: 'DESC' },
            ...page,
        });
    }
    async getPhotoForHr(id) {
        const attendance = await this.records.findOne({
            where: { id },
            select: { photoKey: true },
        });
        if (!attendance) {
            throw new app_error_1.AppError('ATTENDANCE_NOT_FOUND');
        }
        return this.storage.send(new client_s3_1.GetObjectCommand({
            Bucket: this.bucket,
            Key: attendance.photoKey,
        }));
    }
};
exports.AttendanceService = AttendanceService;
exports.AttendanceService = AttendanceService = AttendanceService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(attendance_entity_1.Attendance)),
    __metadata("design:paramtypes", [typeorm_2.Repository])
], AttendanceService);
//# sourceMappingURL=attendance.service.js.map