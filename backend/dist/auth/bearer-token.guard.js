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
Object.defineProperty(exports, "__esModule", { value: true });
exports.BearerTokenGuard = void 0;
const common_1 = require("@nestjs/common");
const jwt_1 = require("@nestjs/jwt");
const app_error_1 = require("../common/errors/app-error");
const employee_entity_1 = require("../employees/employee.entity");
let BearerTokenGuard = class BearerTokenGuard {
    jwt;
    constructor(jwt) {
        this.jwt = jwt;
    }
    async canActivate(context) {
        const request = context.switchToHttp().getRequest();
        const header = request.headers.authorization ?? '';
        const match = /^Bearer ([^\s]+)$/i.exec(header);
        if (!match) {
            throw new app_error_1.AppError('INVALID_ACCESS_TOKEN');
        }
        try {
            const claims = await this.jwt.verifyAsync(match[1], {
                algorithms: ['HS256'],
            });
            const id = Number(claims.sub);
            if (!Number.isSafeInteger(id) ||
                id <= 0 ||
                !Object.values(employee_entity_1.EmployeeRole).includes(claims.role)) {
                throw new app_error_1.AppError('INVALID_ACCESS_TOKEN');
            }
            request.user = { id, role: claims.role };
            return true;
        }
        catch {
            throw new app_error_1.AppError('INVALID_ACCESS_TOKEN');
        }
    }
};
exports.BearerTokenGuard = BearerTokenGuard;
exports.BearerTokenGuard = BearerTokenGuard = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [jwt_1.JwtService])
], BearerTokenGuard);
//# sourceMappingURL=bearer-token.guard.js.map