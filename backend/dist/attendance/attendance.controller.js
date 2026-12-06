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
Object.defineProperty(exports, "__esModule", { value: true });
exports.AttendanceController = void 0;
const common_1 = require("@nestjs/common");
const platform_express_1 = require("@nestjs/platform-express");
const bearer_token_guard_1 = require("../auth/bearer-token.guard");
const hr_guard_1 = require("../auth/hr.guard");
const attendance_service_1 = require("./attendance.service");
const pagination_1 = require("../common/pagination");
const MAX_PHOTO_BYTES = 5 * 1024 * 1024;
let AttendanceController = class AttendanceController {
    attendance;
    constructor(attendance) {
        this.attendance = attendance;
    }
    findAllForHr() {
        return this.attendance.findAllForHr();
    }
    findPageForHr(limit, after) {
        return this.attendance.findPageForHr((0, pagination_1.readPageLimit)(limit), after);
    }
    submit(request, photo) {
        return this.attendance.submit(request.user.id, photo);
    }
    async getPhotoForHr(id) {
        const photo = await this.attendance.getPhotoForHr(id);
        if (!photo.Body) {
            throw new common_1.BadGatewayException('Attendance photo has no content');
        }
        const bytes = await photo.Body.transformToByteArray();
        const image = Buffer.from(bytes);
        const pngSignature = Buffer.from('89504e470d0a1a0a', 'hex');
        const jpegSignature = Buffer.from('ffd8ff', 'hex');
        let contentType;
        if (image.subarray(0, 8).equals(pngSignature)) {
            contentType = 'image/png';
        }
        else if (image.subarray(0, 3).equals(jpegSignature)) {
            contentType = 'image/jpeg';
        }
        else {
            throw new common_1.BadGatewayException('Stored photo format is unrecognized');
        }
        return new common_1.StreamableFile(bytes, {
            type: contentType,
            disposition: 'inline',
        });
    }
};
exports.AttendanceController = AttendanceController;
__decorate([
    (0, common_1.Get)(),
    (0, common_1.UseGuards)(bearer_token_guard_1.BearerTokenGuard, hr_guard_1.HrGuard),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], AttendanceController.prototype, "findAllForHr", null);
__decorate([
    (0, common_1.Get)('page'),
    (0, common_1.UseGuards)(bearer_token_guard_1.BearerTokenGuard, hr_guard_1.HrGuard),
    __param(0, (0, common_1.Query)('limit')),
    __param(1, (0, common_1.Query)('after')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", void 0)
], AttendanceController.prototype, "findPageForHr", null);
__decorate([
    (0, common_1.Post)(),
    (0, common_1.HttpCode)(201),
    (0, common_1.UseGuards)(bearer_token_guard_1.BearerTokenGuard),
    (0, common_1.UseInterceptors)((0, platform_express_1.FileInterceptor)('photo', {
        limits: { fileSize: MAX_PHOTO_BYTES },
    })),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.UploadedFile)(new common_1.ParseFilePipe({
        validators: [
            new common_1.MaxFileSizeValidator({ maxSize: MAX_PHOTO_BYTES }),
            new common_1.FileTypeValidator({ fileType: /^image\/(jpeg|png)$/ }),
        ],
    }))),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", void 0)
], AttendanceController.prototype, "submit", null);
__decorate([
    (0, common_1.Get)(':id/photo'),
    (0, common_1.UseGuards)(bearer_token_guard_1.BearerTokenGuard, hr_guard_1.HrGuard),
    __param(0, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number]),
    __metadata("design:returntype", Promise)
], AttendanceController.prototype, "getPhotoForHr", null);
exports.AttendanceController = AttendanceController = __decorate([
    (0, common_1.Controller)('attendance'),
    __metadata("design:paramtypes", [attendance_service_1.AttendanceService])
], AttendanceController);
//# sourceMappingURL=attendance.controller.js.map