import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Employee, EmployeeRole } from './employee.entity';
import { EmployeesService } from './employees.service';
import { IsNull, QueryFailedError } from 'typeorm';
import { verify } from 'argon2';

describe('EmployeesService', () => {
  let service: EmployeesService;
  const repository = {
    createQueryBuilder: jest.fn(),
    create: jest.fn(),
    save: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
  };
  const dto = { fullName: 'Dina Demo', email: 'dina@example.test' };

  beforeEach(async () => {
    jest.resetAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        EmployeesService,
        { provide: getRepositoryToken(Employee), useValue: repository },
      ],
    }).compile();

    service = module.get<EmployeesService>(EmployeesService);
  });

  it('returns password setup status as a boolean for each employee', async () => {
    const rows = [
      { id: 1, ...dto, role: EmployeeRole.Employee, hasPassword: 1 },
      { id: 2, ...dto, role: EmployeeRole.Employee, hasPassword: 0 },
    ];
    repository.createQueryBuilder.mockReturnValue({
      select: jest.fn().mockReturnThis(),
      addSelect: jest.fn().mockReturnThis(),
      orderBy: jest.fn().mockReturnThis(),
      getRawMany: jest.fn().mockResolvedValue(rows),
    });

    await expect(service.findAllEmployee()).resolves.toEqual([
      { ...rows[0], hasPassword: true },
      { ...rows[1], hasPassword: false },
    ]);
  });

  it('limits the employee query and uses the last visible ID as the cursor', async () => {
    const row = { id: 4, ...dto, role: EmployeeRole.Employee, hasPassword: 1 };
    const query = {
      select: jest.fn().mockReturnThis(),
      addSelect: jest.fn().mockReturnThis(),
      orderBy: jest.fn().mockReturnThis(),
      take: jest.fn().mockReturnThis(),
      where: jest.fn().mockReturnThis(),
      getRawMany: jest.fn().mockResolvedValue([row, { ...row, id: 5 }]),
    };
    repository.createQueryBuilder.mockReturnValue(query);

    await expect(service.findPage(1, 3)).resolves.toEqual({
      items: [{ ...row, hasPassword: true }],
      nextCursor: '4',
    });
    expect(query.where).toHaveBeenCalledWith('employee.id > :afterId', {
      afterId: 3,
    });
    expect(query.take).toHaveBeenCalledWith(2);
  });

  it('writes a verifiable hash only to an employee without a password', async () => {
    const password = 'initial-password-test';
    repository.update.mockResolvedValue({ affected: 1 });

    await service.setInitialPassword(1, password);

    const [criteria, changes] = repository.update.mock.calls[0];
    expect(criteria).toEqual({
      id: 1,
      role: EmployeeRole.Employee,
      passwordHash: IsNull(),
    });
    expect(changes).not.toHaveProperty('password');
    expect(changes.passwordHash).not.toBe(password);
    await expect(verify(changes.passwordHash, password)).resolves.toBe(true);
  });

  it('returns the saved employee with the generated ID', async () => {
    repository.create.mockReturnValue(dto);
    repository.save.mockResolvedValue({ id: 1, ...dto });
    await expect(service.createEmployee(dto)).resolves.toEqual({
      id: 1,
      ...dto,
    });
  });

  it('updates the requested employee', async () => {
    repository.update.mockResolvedValue({ affected: 1 });
    await expect(service.updateEmployee(1, dto)).resolves.toEqual({
      id: 1,
      ...dto,
    });
    expect(repository.update).toHaveBeenCalledWith(1, dto);
  });

  it('deletes the requested employee without returning a body', async () => {
    repository.delete.mockResolvedValue({ affected: 1 });
    await expect(service.deleteEmployee(1)).resolves.toBeUndefined();
    expect(repository.delete).toHaveBeenCalledWith(1);
  });

  it('returns not found when update or deletion affects no rows', async () => {
    repository.update.mockResolvedValue({ affected: 0 });
    repository.delete.mockResolvedValue({ affected: 0 });
    const expected = { code: 'EMPLOYEE_NOT_FOUND', status: 404 };
    await expect(service.updateEmployee(1, dto)).rejects.toMatchObject(
      expected,
    );
    await expect(service.deleteEmployee(1)).rejects.toMatchObject(expected);
  });

  it('maps duplicate email errors from create and update to a conflict', async () => {
    const error = new QueryFailedError(
      'write',
      [],
      Object.assign(new Error(), { code: 'ER_DUP_ENTRY' }),
    );
    repository.save.mockRejectedValue(error);
    repository.update.mockRejectedValue(error);
    const expected = { code: 'EMPLOYEE_EMAIL_TAKEN', status: 409 };
    await expect(service.createEmployee(dto)).rejects.toMatchObject(expected);
    await expect(service.updateEmployee(1, dto)).rejects.toMatchObject(
      expected,
    );
  });
});
