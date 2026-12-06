"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppErrorFilter = void 0;
const common_1 = require("@nestjs/common");
const app_error_1 = require("./app-error");
let AppErrorFilter = class AppErrorFilter {
    catch(error, host) {
        const response = host.switchToHttp().getResponse();
        response.status(error.status).json({
            statusCode: error.status,
            errorCode: error.code,
            message: error.message,
        });
    }
};
exports.AppErrorFilter = AppErrorFilter;
exports.AppErrorFilter = AppErrorFilter = __decorate([
    (0, common_1.Catch)(app_error_1.AppError)
], AppErrorFilter);
//# sourceMappingURL=app-error.filter.js.map