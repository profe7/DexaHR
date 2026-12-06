"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.HrGuard = void 0;
const common_1 = require("@nestjs/common");
const app_error_1 = require("../common/errors/app-error");
const employee_entity_1 = require("../employees/employee.entity");
let HrGuard = class HrGuard {
    canActivate(context) {
        const request = context.switchToHttp().getRequest();
        if (request.user?.role !== employee_entity_1.EmployeeRole.Hr) {
            throw new app_error_1.AppError('HR_ACCESS_REQUIRED');
        }
        return true;
    }
};
exports.HrGuard = HrGuard;
exports.HrGuard = HrGuard = __decorate([
    (0, common_1.Injectable)()
], HrGuard);
//# sourceMappingURL=hr.guard.js.map