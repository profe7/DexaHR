import { Repository } from 'typeorm';
import { Employee, EmployeeRole } from './employee.entity';
import { CreateEmployeeDto } from './dto/create-employee.dto';
export declare class EmployeesService {
    private readonly employees;
    constructor(employees: Repository<Employee>);
    findAllEmployee(): Promise<{
        hasPassword: boolean;
        id: number;
        fullName: string;
        email: string;
        role: EmployeeRole;
    }[]>;
    findPage(limit: number, afterId?: number): Promise<{
        items: {
            hasPassword: boolean;
            id: number;
            fullName: string;
            email: string;
            role: EmployeeRole;
        }[];
        nextCursor: string | null;
    }>;
    private findRows;
    createEmployee(dto: CreateEmployeeDto): Promise<Employee>;
    updateEmployee(id: number, dto: CreateEmployeeDto): Promise<{
        id: number;
        fullName: string;
        email: string;
    }>;
    deleteEmployee(id: number): Promise<void>;
    setInitialPassword(id: number, password: string): Promise<void>;
    private rethrowWriteError;
}
