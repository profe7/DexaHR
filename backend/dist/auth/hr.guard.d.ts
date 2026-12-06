import { CanActivate, ExecutionContext } from '@nestjs/common';
export declare class HrGuard implements CanActivate {
    canActivate(context: ExecutionContext): boolean;
}
