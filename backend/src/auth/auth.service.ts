import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as argon2 from 'argon2';

import { AppError } from '../common/errors/app-error';
import { Employee } from '../employees/employee.entity';
import { LoginDto } from './dto/login.dto';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(Employee)
    private readonly employees: Repository<Employee>,
    private readonly jwt: JwtService,
  ) {}

  async login(dto: LoginDto) {
    const employee = await this.employees.findOne({
      where: { email: dto.email },
      select: { id: true, role: true, passwordHash: true },
    });

    if (!employee?.passwordHash) {
      throw new AppError('INVALID_CREDENTIALS');
    }

    const matches = await argon2.verify(employee.passwordHash, dto.password);

    if (!matches) {
      throw new AppError('INVALID_CREDENTIALS');
    }

    const accessToken = await this.jwt.signAsync({
      sub: String(employee.id),
      role: employee.role,
    });

    return { accessToken };
  }
}
