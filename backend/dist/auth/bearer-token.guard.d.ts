import { CanActivate, ExecutionContext } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import type { Request } from 'express';
import { EmployeeRole } from '../employees/employee.entity';
export type AuthenticatedRequest = Request & {
    user: {
        id: number;
        role: EmployeeRole;
    };
};
export declare class BearerTokenGuard implements CanActivate {
    private readonly jwt;
    constructor(jwt: JwtService);
    canActivate(context: ExecutionContext): Promise<boolean>;
}
