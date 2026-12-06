import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

export enum EmployeeRole {
  Employee = 'employee',
  Hr = 'hr',
}

@Entity('employees')
export class Employee {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ length: 120 })
  fullName!: string;

  @Column({ length: 254, unique: true })
  email!: string;

  @Column({
    type: 'enum',
    enum: EmployeeRole,
    default: EmployeeRole.Employee,
  })
  role!: EmployeeRole;

  @Column({ type: 'varchar', length: 255, nullable: true, select: false })
  passwordHash!: string | null;
}
