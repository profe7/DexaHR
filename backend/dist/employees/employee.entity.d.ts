export declare enum EmployeeRole {
    Employee = "employee",
    Hr = "hr"
}
export declare class Employee {
    id: number;
    fullName: string;
    email: string;
    role: EmployeeRole;
    passwordHash: string | null;
}
