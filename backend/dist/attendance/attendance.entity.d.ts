import { Employee } from '../employees/employee.entity';
export declare class Attendance {
    id: number;
    employee: Employee;
    submittedAt: Date;
    photoKey: string;
}
