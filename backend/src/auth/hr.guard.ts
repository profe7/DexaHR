import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { AppError } from '../common/errors/app-error';
import { EmployeeRole } from '../employees/employee.entity';
import type { AuthenticatedRequest } from './bearer-token.guard';
import { Observable } from 'rxjs';

@Injectable()
export class HrGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();

    if (request.user?.role !== EmployeeRole.Hr) {
      throw new AppError('HR_ACCESS_REQUIRED');
    }

    return true;
  }
}
