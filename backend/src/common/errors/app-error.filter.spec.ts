import type { ArgumentsHost } from '@nestjs/common';
import { AppError } from './app-error';
import { AppErrorFilter } from './app-error.filter';

it('writes the application error code and message with the matching HTTP status', () => {
  const json = jest.fn();
  const status = jest.fn().mockReturnValue({ json });
  const host = {
    switchToHttp: () => ({ getResponse: () => ({ status }) }),
  } as ArgumentsHost;
  new AppErrorFilter().catch(new AppError('ATTENDANCE_NOT_FOUND'), host);
  expect(status).toHaveBeenCalledWith(404);
  expect(json).toHaveBeenCalledWith({
    statusCode: 404,
    errorCode: 'ATTENDANCE_NOT_FOUND',
    message: 'Attendance record was not found',
  });
});
