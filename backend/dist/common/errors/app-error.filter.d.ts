import { ArgumentsHost, ExceptionFilter } from '@nestjs/common';
import { AppError } from './app-error';
export declare class AppErrorFilter implements ExceptionFilter<AppError> {
    catch(error: AppError, host: ArgumentsHost): void;
}
