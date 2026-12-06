import { HttpStatus } from '@nestjs/common';

const errorCatalog = {
  INVALID_PAGE_LIMIT: {
    status: HttpStatus.BAD_REQUEST,
    message: 'Page limit must be a whole number from 1 to 100',
  },
  INVALID_PAGE_CURSOR: {
    status: HttpStatus.BAD_REQUEST,
    message: 'Page cursor is invalid',
  },
  EMPLOYEE_NOT_FOUND: {
    status: HttpStatus.NOT_FOUND,
    message: 'Employee was not found',
  },
  EMPLOYEE_EMAIL_TAKEN: {
    status: HttpStatus.CONFLICT,
    message: 'An employee with this email already exists',
  },
  EMPLOYEE_PASSWORD_ALREADY_SET: {
    status: HttpStatus.CONFLICT,
    message: 'This employee already has a password',
  },
  EMPLOYEE_PASSWORD_SETUP_NOT_ALLOWED: {
    status: HttpStatus.FORBIDDEN,
    message: 'Initial password setup is only available for employee accounts',
  },
  INVALID_CREDENTIALS: {
    status: HttpStatus.UNAUTHORIZED,
    message: 'Email or password is incorrect',
  },
  INVALID_ACCESS_TOKEN: {
    status: HttpStatus.UNAUTHORIZED,
    message: 'A valid access token is required',
  },
  HR_ACCESS_REQUIRED: {
    status: HttpStatus.FORBIDDEN,
    message: 'HR access is required',
  },
  ATTENDANCE_PHOTO_UPLOAD_FAILED: {
    status: HttpStatus.BAD_GATEWAY,
    message: 'Could not confirm the attendance photo upload',
  },
  ATTENDANCE_SAVE_FAILED: {
    status: HttpStatus.INTERNAL_SERVER_ERROR,
    message: 'Could not confirm the attendance submission',
  },
  ATTENDANCE_NOT_FOUND: {
    status: HttpStatus.NOT_FOUND,
    message: 'Attendance record was not found',
  },
} as const;

export type ErrorCode = keyof typeof errorCatalog;

export class AppError extends Error {
  readonly status: HttpStatus;

  constructor(readonly code: ErrorCode) {
    const definition = errorCatalog[code];
    super(definition.message);
    this.status = definition.status;
  }
}
