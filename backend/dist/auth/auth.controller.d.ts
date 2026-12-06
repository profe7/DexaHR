import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';
import type { AuthenticatedRequest } from './bearer-token.guard';
export declare class AuthController {
    private readonly auth;
    constructor(auth: AuthService);
    me(request: AuthenticatedRequest): {
        id: number;
        role: import("../employees/employee.entity").EmployeeRole;
    };
    login(dto: LoginDto): Promise<{
        accessToken: string;
    }>;
}
