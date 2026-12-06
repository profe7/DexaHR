const errorMessages = {
  INVALID_PAGE_LIMIT: 'Page size must be between 1 and 100.',
  INVALID_PAGE_CURSOR:
    'This page could not be loaded. Go to the previous page.',
  INVALID_CREDENTIALS: 'Email or password is incorrect.',
  INVALID_ACCESS_TOKEN:
    'Your session is no longer valid. Please sign in again.',
  SIGN_IN_FAILED: 'Sign-in failed. Please try again.',
  PROFILE_LOAD_FAILED: 'Could not load your profile. Please try again.',
  ATTENDANCE_PHOTO_UPLOAD_FAILED: 'Could not confirm the photo upload.',
  ATTENDANCE_SAVE_FAILED: 'Could not confirm that your check-in was saved.',
  CHECK_IN_FAILED: 'Could not submit your check-in.',
  HR_ACCESS_REQUIRED: 'This action requires HR access.',
  ATTENDANCE_LIST_FAILED: 'Could not load attendance records.',
  ATTENDANCE_NOT_FOUND: 'This attendance record could not be found.',
  ATTENDANCE_PHOTO_LOAD_FAILED: 'Could not load the attendance photo.',
  EMPLOYEE_LIST_FAILED: 'Could not load employees.',
  EMPLOYEE_EMAIL_TAKEN: 'An employee with this email already exists.',
  EMPLOYEE_CREATE_FAILED: 'Could not add the employee.',
  EMPLOYEE_NOT_FOUND: 'This employee no longer exists.',
  EMPLOYEE_UPDATE_FAILED: 'Could not update the employee.',
  EMPLOYEE_PASSWORD_ALREADY_SET: 'This employee already has a password.',
  EMPLOYEE_PASSWORD_SETUP_NOT_ALLOWED:
    'Initial password setup is only available for employee accounts.',
  EMPLOYEE_PASSWORD_SETUP_FAILED: 'Could not set the initial password.',
} as const;

type ErrorCode = keyof typeof errorMessages;

export class ApiError extends Error {
  readonly status: number;

  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

function isKnownErrorCode(code: unknown): code is ErrorCode {
  return typeof code === 'string' && Object.hasOwn(errorMessages, code);
}

export async function toApiError(
  response: Response,
  fallback: ErrorCode,
): Promise<ApiError> {
  const body: unknown = await response.json().catch(() => null);
  const code =
    body && typeof body === 'object' && 'errorCode' in body
      ? body.errorCode
      : undefined;

  const message = errorMessages[isKnownErrorCode(code) ? code : fallback];
  return new ApiError(message, response.status);
}
