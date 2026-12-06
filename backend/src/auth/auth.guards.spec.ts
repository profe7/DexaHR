import type { ExecutionContext } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { EmployeeRole } from '../employees/employee.entity';
import { BearerTokenGuard } from './bearer-token.guard';
import { HrGuard } from './hr.guard';

function contextFor(request: object): ExecutionContext {
  return {
    switchToHttp: () => ({ getRequest: () => request }),
  } as ExecutionContext;
}

describe('BearerTokenGuard', () => {
  const jwt = new JwtService({ secret: 'unit-test-secret' });
  const guard = new BearerTokenGuard(jwt);
  const claims = { sub: '42', role: EmployeeRole.Employee };

  it('attaches the verified employee identity', async () => {
    const request = {
      headers: { authorization: 'Bearer ' + jwt.sign(claims) },
    };
    await expect(guard.canActivate(contextFor(request))).resolves.toBe(true);
    expect(request).toHaveProperty('user', {
      id: 42,
      role: EmployeeRole.Employee,
    });
  });

  it.each([
    ['missing header', undefined],
    ['wrong scheme', 'Basic abc'],
    ['malformed token', 'Bearer invalid'],
    [
      'invalid signature',
      'Bearer ' + jwt.sign(claims, { secret: 'other-secret' }),
    ],
    ['expired token', 'Bearer ' + jwt.sign(claims, { expiresIn: -60 })],
    ['invalid subject', 'Bearer ' + jwt.sign({ ...claims, sub: '0' })],
    ['invalid role', 'Bearer ' + jwt.sign({ ...claims, role: 'unknown' })],
  ])(
    'rejects %s without attaching an identity',
    async (_case, authorization) => {
      const request = { headers: { authorization } };
      await expect(
        guard.canActivate(contextFor(request)),
      ).rejects.toMatchObject({
        code: 'INVALID_ACCESS_TOKEN',
        status: 401,
      });
      expect(request).not.toHaveProperty('user');
    },
  );
});

describe('HrGuard', () => {
  const guard = new HrGuard();

  it('allows HR', () => {
    expect(
      guard.canActivate(contextFor({ user: { role: EmployeeRole.Hr } })),
    ).toBe(true);
  });

  it.each([EmployeeRole.Employee, undefined])('denies role %s', (role) => {
    expect(() =>
      guard.canActivate(contextFor(role ? { user: { role } } : {})),
    ).toThrow(
      expect.objectContaining({ code: 'HR_ACCESS_REQUIRED', status: 403 }),
    );
  });
});
