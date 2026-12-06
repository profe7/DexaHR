import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { hash } from 'argon2';
import { IsNull, Repository, QueryFailedError } from 'typeorm';
import { Employee, EmployeeRole } from './employee.entity';
import { CreateEmployeeDto } from './dto/create-employee.dto';
import { AppError } from '../common/errors/app-error';
import { makePage } from '../common/pagination';

@Injectable()
export class EmployeesService {
  constructor(
    @InjectRepository(Employee)
    private readonly employees: Repository<Employee>,
  ) {}

  findAllEmployee() {
    return this.findRows();
  }

  async findPage(limit: number, afterId?: number) {
    const rows = await this.findRows({ take: limit + 1, afterId });
    return makePage(rows, limit, (employee) => String(employee.id));
  }

  private async findRows(page?: { take: number; afterId?: number }) {
    const query = this.employees
      .createQueryBuilder('employee')
      .select('employee.id', 'id')
      .addSelect('employee.fullName', 'fullName')
      .addSelect('employee.email', 'email')
      .addSelect('employee.role', 'role')
      .addSelect('employee.passwordHash IS NOT NULL', 'hasPassword')
      .orderBy('employee.id', 'ASC');

    if (page) query.take(page.take);
    if (page?.afterId !== undefined) {
      query.where('employee.id > :afterId', { afterId: page.afterId });
    }

    const rows = await query.getRawMany<
      Pick<Employee, 'id' | 'fullName' | 'email' | 'role'> & {
        hasPassword: number;
      }
    >();

    return rows.map((row) => ({
      ...row,
      hasPassword: Number(row.hasPassword) === 1,
    }));
  }

  async createEmployee(dto: CreateEmployeeDto) {
    const employee = this.employees.create(dto);
    try {
      return await this.employees.save(employee);
    } catch (error) {
      this.rethrowWriteError(error);
    }
  }

  async updateEmployee(id: number, dto: CreateEmployeeDto) {
    try {
      const result = await this.employees.update(id, dto);

      if (result.affected === 0) {
        throw new AppError('EMPLOYEE_NOT_FOUND');
      }

      return { id, fullName: dto.fullName, email: dto.email };
    } catch (error) {
      this.rethrowWriteError(error);
    }
  }

  async deleteEmployee(id: number) {
    const result = await this.employees.delete(id);

    if (result.affected === 0) {
      throw new AppError('EMPLOYEE_NOT_FOUND');
    }
  }

  async setInitialPassword(id: number, password: string): Promise<void> {
    const passwordHash = await hash(password);
    const result = await this.employees.update(
      { id, role: EmployeeRole.Employee, passwordHash: IsNull() },
      { passwordHash },
    );

    if (result.affected === 1) return;

    const employee = await this.employees.findOne({
      where: { id },
      select: { id: true, role: true },
    });
    if (!employee) throw new AppError('EMPLOYEE_NOT_FOUND');
    if (employee.role !== EmployeeRole.Employee) {
      throw new AppError('EMPLOYEE_PASSWORD_SETUP_NOT_ALLOWED');
    }
    throw new AppError('EMPLOYEE_PASSWORD_ALREADY_SET');
  }

  private rethrowWriteError(error: unknown): never {
    if (
      error instanceof QueryFailedError &&
      'code' in error.driverError &&
      error.driverError.code === 'ER_DUP_ENTRY'
    ) {
      throw new AppError('EMPLOYEE_EMAIL_TAKEN');
    }

    throw error;
  }
}
