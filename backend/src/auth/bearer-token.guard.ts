import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import type { Request } from 'express';
import { AppError } from '../common/errors/app-error';
import { EmployeeRole } from '../employees/employee.entity';
import { Observable } from 'rxjs';

export type AuthenticatedRequest = Request & {
  user: { id: number; role: EmployeeRole };
};

@Injectable()
export class BearerTokenGuard implements CanActivate {
  constructor(private readonly jwt: JwtService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const header = request.headers.authorization ?? '';
    const match = /^Bearer ([^\s]+)$/i.exec(header);

    if (!match) {
      throw new AppError('INVALID_ACCESS_TOKEN');
    }

    try {
      const claims = await this.jwt.verifyAsync(match[1], {
        algorithms: ['HS256'],
      });

      const id = Number(claims.sub);

      if (
        !Number.isSafeInteger(id) ||
        id <= 0 ||
        !Object.values(EmployeeRole).includes(claims.role)
      ) {
        throw new AppError('INVALID_ACCESS_TOKEN');
      }

      request.user = { id, role: claims.role };
      return true;
    } catch {
      throw new AppError('INVALID_ACCESS_TOKEN');
    }
  }
}
