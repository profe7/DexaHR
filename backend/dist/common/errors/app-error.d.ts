import { HttpStatus } from '@nestjs/common';
declare const errorCatalog: {
    readonly INVALID_PAGE_LIMIT: {
        readonly status: HttpStatus.BAD_REQUEST;
        readonly message: "Page limit must be a whole number from 1 to 100";
    };
    readonly INVALID_PAGE_CURSOR: {
        readonly status: HttpStatus.BAD_REQUEST;
        readonly message: "Page cursor is invalid";
    };
    readonly EMPLOYEE_NOT_FOUND: {
        readonly status: HttpStatus.NOT_FOUND;
        readonly message: "Employee was not found";
    };
    readonly EMPLOYEE_EMAIL_TAKEN: {
        readonly status: HttpStatus.CONFLICT;
        readonly message: "An employee with this email already exists";
    };
    readonly EMPLOYEE_PASSWORD_ALREADY_SET: {
        readonly status: HttpStatus.CONFLICT;
        readonly message: "This employee already has a password";
    };
    readonly EMPLOYEE_PASSWORD_SETUP_NOT_ALLOWED: {
        readonly status: HttpStatus.FORBIDDEN;
        readonly message: "Initial password setup is only available for employee accounts";
    };
    readonly INVALID_CREDENTIALS: {
        readonly status: HttpStatus.UNAUTHORIZED;
        readonly message: "Email or password is incorrect";
    };
    readonly INVALID_ACCESS_TOKEN: {
        readonly status: HttpStatus.UNAUTHORIZED;
        readonly message: "A valid access token is required";
    };
    readonly HR_ACCESS_REQUIRED: {
        readonly status: HttpStatus.FORBIDDEN;
        readonly message: "HR access is required";
    };
    readonly ATTENDANCE_PHOTO_UPLOAD_FAILED: {
        readonly status: HttpStatus.BAD_GATEWAY;
        readonly message: "Could not confirm the attendance photo upload";
    };
    readonly ATTENDANCE_SAVE_FAILED: {
        readonly status: HttpStatus.INTERNAL_SERVER_ERROR;
        readonly message: "Could not confirm the attendance submission";
    };
    readonly ATTENDANCE_NOT_FOUND: {
        readonly status: HttpStatus.NOT_FOUND;
        readonly message: "Attendance record was not found";
    };
};
export type ErrorCode = keyof typeof errorCatalog;
export declare class AppError extends Error {
    readonly code: ErrorCode;
    readonly status: HttpStatus;
    constructor(code: ErrorCode);
}
export {};
