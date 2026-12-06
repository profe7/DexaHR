import { Test, TestingModule } from '@nestjs/testing';
import { AuthService } from './auth.service';
import { JwtService } from '@nestjs/jwt';
import { getRepositoryToken } from '@nestjs/typeorm';
import * as argon2 from 'argon2';
import { Employee, EmployeeRole } from '../employees/employee.entity';

describe('AuthService', () => {
  let service: AuthService;

  const employees = { findOne: jest.fn() };
  const jwt = { signAsync: jest.fn() };
  const email = 'employee@example.test';
  const password = 'test-password';

  let passwordHash: string;

  beforeAll(async () => {
    passwordHash = await argon2.hash(password);
  });

  beforeEach(async () => {
    jest.resetAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: getRepositoryToken(Employee), useValue: employees },
        { provide: JwtService, useValue: jwt },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
  });

  it('signs a token with the employee ID and role when the password matches', async () => {
    employees.findOne.mockResolvedValue({
      id: 42,
      role: EmployeeRole.Employee,
      passwordHash,
    });
    jwt.signAsync.mockResolvedValue('test-token');

    await expect(service.login({ email, password })).resolves.toEqual({
      accessToken: 'test-token',
    });

    expect(jwt.signAsync).toHaveBeenCalledWith({
      sub: '42',
      role: EmployeeRole.Employee,
    });
  });

  it('rejects a wrong password without signing a token', async () => {
    employees.findOne.mockResolvedValue({
      id: 42,
      role: EmployeeRole.Employee,
      passwordHash,
    });

    await expect(
      service.login({ email, password: 'wrong-password' }),
    ).rejects.toMatchObject({ code: 'INVALID_CREDENTIALS' });

    expect(jwt.signAsync).not.toHaveBeenCalled();
  });

  it.each([null, { id: 42, passwordHash: null }])(
    'rejects unknown or unprovisioned accounts (%j)',
    async (employee) => {
      employees.findOne.mockResolvedValue(employee);
      await expect(service.login({ email, password })).rejects.toMatchObject({
        code: 'INVALID_CREDENTIALS',
      });
      expect(jwt.signAsync).not.toHaveBeenCalled();
    },
  );
});
