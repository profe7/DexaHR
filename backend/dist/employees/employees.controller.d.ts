import { EmployeesService } from './employees.service';
import { CreateEmployeeDto } from './dto/create-employee.dto';
import { SetInitialPasswordDto } from './dto/set-initial-password.dto';
export declare class EmployeesController {
    private readonly employeesService;
    constructor(employeesService: EmployeesService);
    getAllEmployee(): Promise<{
        hasPassword: boolean;
        id: number;
        fullName: string;
        email: string;
        role: import("./employee.entity").EmployeeRole;
    }[]>;
    getEmployeePage(limit: unknown, after: unknown): Promise<{
        items: {
            hasPassword: boolean;
            id: number;
            fullName: string;
            email: string;
            role: import("./employee.entity").EmployeeRole;
        }[];
        nextCursor: string | null;
    }>;
    createEmployee(dto: CreateEmployeeDto): Promise<import("./employee.entity").Employee>;
    updateEmployee(id: number, dto: CreateEmployeeDto): Promise<{
        id: number;
        fullName: string;
        email: string;
    }>;
    setInitialPassword(id: number, dto: SetInitialPasswordDto): Promise<void>;
    deleteEmployee(id: number): Promise<void>;
}
