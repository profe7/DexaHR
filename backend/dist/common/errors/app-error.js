"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppError = void 0;
const common_1 = require("@nestjs/common");
const errorCatalog = {
    INVALID_PAGE_LIMIT: {
        status: common_1.HttpStatus.BAD_REQUEST,
        message: 'Page limit must be a whole number from 1 to 100',
    },
    INVALID_PAGE_CURSOR: {
        status: common_1.HttpStatus.BAD_REQUEST,
        message: 'Page cursor is invalid',
    },
    EMPLOYEE_NOT_FOUND: {
        status: common_1.HttpStatus.NOT_FOUND,
        message: 'Employee was not found',
    },
    EMPLOYEE_EMAIL_TAKEN: {
        status: common_1.HttpStatus.CONFLICT,
        message: 'An employee with this email already exists',
    },
    EMPLOYEE_PASSWORD_ALREADY_SET: {
        status: common_1.HttpStatus.CONFLICT,
        message: 'This employee already has a password',
    },
    EMPLOYEE_PASSWORD_SETUP_NOT_ALLOWED: {
        status: common_1.HttpStatus.FORBIDDEN,
        message: 'Initial password setup is only available for employee accounts',
    },
    INVALID_CREDENTIALS: {
        status: common_1.HttpStatus.UNAUTHORIZED,
        message: 'Email or password is incorrect',
    },
    INVALID_ACCESS_TOKEN: {
        status: common_1.HttpStatus.UNAUTHORIZED,
        message: 'A valid access token is required',
    },
    HR_ACCESS_REQUIRED: {
        status: common_1.HttpStatus.FORBIDDEN,
        message: 'HR access is required',
    },
    ATTENDANCE_PHOTO_UPLOAD_FAILED: {
        status: common_1.HttpStatus.BAD_GATEWAY,
        message: 'Could not confirm the attendance photo upload',
    },
    ATTENDANCE_SAVE_FAILED: {
        status: common_1.HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Could not confirm the attendance submission',
    },
    ATTENDANCE_NOT_FOUND: {
        status: common_1.HttpStatus.NOT_FOUND,
        message: 'Attendance record was not found',
    },
};
class AppError extends Error {
    code;
    status;
    constructor(code) {
        const definition = errorCatalog[code];
        super(definition.message);
        this.code = code;
        this.status = definition.status;
    }
}
exports.AppError = AppError;
//# sourceMappingURL=app-error.js.map