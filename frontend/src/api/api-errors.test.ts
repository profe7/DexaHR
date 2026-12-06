import { describe, expect, it } from 'vitest';
import { toApiError } from './api-errors';

describe('toApiError', () => {
  it('uses the frontend message for a recognized backend code', async () => {
    const response = Response.json(
      { errorCode: 'EMPLOYEE_EMAIL_TAKEN', message: 'Database detail' },
      { status: 409 },
    );

    await expect(
      toApiError(response, 'EMPLOYEE_CREATE_FAILED'),
    ).resolves.toMatchObject({
      status: 409,
      message: 'An employee with this email already exists.',
    });
  });

  it.each([
    ['invalid JSON', '<html>Proxy error</html>'],
    ['unknown error code', '{"errorCode":"UNKNOWN"}'],
    ['inherited object key', '{"errorCode":"toString"}'],
  ])('uses a safe fallback for %s', async (_label, body) => {
    const error = await toApiError(
      new Response(body, { status: 502 }),
      'ATTENDANCE_LIST_FAILED',
    );

    expect(error.status).toBe(502);
    expect(error.message).toBe('Could not load attendance records.');
  });
});
