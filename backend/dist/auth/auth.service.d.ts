import { JwtService } from '@nestjs/jwt';
import { Repository } from 'typeorm';
import { Employee } from '../employees/employee.entity';
import { LoginDto } from './dto/login.dto';
export declare class AuthService {
    private readonly employees;
    private readonly jwt;
    constructor(employees: Repository<Employee>, jwt: JwtService);
    login(dto: LoginDto): Promise<{
        accessToken: string;
    }>;
}
