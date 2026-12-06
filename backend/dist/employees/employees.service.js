"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.EmployeesService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const argon2_1 = require("argon2");
const typeorm_2 = require("typeorm");
const employee_entity_1 = require("./employee.entity");
const app_error_1 = require("../common/errors/app-error");
const pagination_1 = require("../common/pagination");
let EmployeesService = class EmployeesService {
    employees;
    constructor(employees) {
        this.employees = employees;
    }
    findAllEmployee() {
        return this.findRows();
    }
    async findPage(limit, afterId) {
        const rows = await this.findRows({ take: limit + 1, afterId });
        return (0, pagination_1.makePage)(rows, limit, (employee) => String(employee.id));
    }
    async findRows(page) {
        const query = this.employees
            .createQueryBuilder('employee')
            .select('employee.id', 'id')
            .addSelect('employee.fullName', 'fullName')
            .addSelect('employee.email', 'email')
            .addSelect('employee.role', 'role')
            .addSelect('employee.passwordHash IS NOT NULL', 'hasPassword')
            .orderBy('employee.id', 'ASC');
        if (page)
            query.take(page.take);
        if (page?.afterId !== undefined) {
            query.where('employee.id > :afterId', { afterId: page.afterId });
        }
        const rows = await query.getRawMany();
        return rows.map((row) => ({
            ...row,
            hasPassword: Number(row.hasPassword) === 1,
        }));
    }
    async createEmployee(dto) {
        const employee = this.employees.create(dto);
        try {
            return await this.employees.save(employee);
        }
        catch (error) {
            this.rethrowWriteError(error);
        }
    }
    async updateEmployee(id, dto) {
        try {
            const result = await this.employees.update(id, dto);
            if (result.affected === 0) {
                throw new app_error_1.AppError('EMPLOYEE_NOT_FOUND');
            }
            return { id, fullName: dto.fullName, email: dto.email };
        }
        catch (error) {
            this.rethrowWriteError(error);
        }
    }
    async deleteEmployee(id) {
        const result = await this.employees.delete(id);
        if (result.affected === 0) {
            throw new app_error_1.AppError('EMPLOYEE_NOT_FOUND');
        }
    }
    async setInitialPassword(id, password) {
        const passwordHash = await (0, argon2_1.hash)(password);
        const result = await this.employees.update({ id, role: employee_entity_1.EmployeeRole.Employee, passwordHash: (0, typeorm_2.IsNull)() }, { passwordHash });
        if (result.affected === 1)
            return;
        const employee = await this.employees.findOne({
            where: { id },
            select: { id: true, role: true },
        });
        if (!employee)
            throw new app_error_1.AppError('EMPLOYEE_NOT_FOUND');
        if (employee.role !== employee_entity_1.EmployeeRole.Employee) {
            throw new app_error_1.AppError('EMPLOYEE_PASSWORD_SETUP_NOT_ALLOWED');
        }
        throw new app_error_1.AppError('EMPLOYEE_PASSWORD_ALREADY_SET');
    }
    rethrowWriteError(error) {
        if (error instanceof typeorm_2.QueryFailedError &&
            'code' in error.driverError &&
            error.driverError.code === 'ER_DUP_ENTRY') {
            throw new app_error_1.AppError('EMPLOYEE_EMAIL_TAKEN');
        }
        throw error;
    }
};
exports.EmployeesService = EmployeesService;
exports.EmployeesService = EmployeesService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(employee_entity_1.Employee)),
    __metadata("design:paramtypes", [typeorm_2.Repository])
], EmployeesService);
//# sourceMappingURL=employees.service.js.map