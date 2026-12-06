import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  ParseIntPipe,
  Param,
  Query,
  HttpCode,
  UseGuards,
} from '@nestjs/common';
import { EmployeesService } from './employees.service';
import { CreateEmployeeDto } from './dto/create-employee.dto';
import { SetInitialPasswordDto } from './dto/set-initial-password.dto';
import { BearerTokenGuard } from '../auth/bearer-token.guard';
import { HrGuard } from '../auth/hr.guard';
import { readCursorId, readPageLimit } from '../common/pagination';

@Controller('employees')
@UseGuards(BearerTokenGuard, HrGuard)
export class EmployeesController {
  constructor(private readonly employeesService: EmployeesService) {}

  @Get()
  getAllEmployee() {
    return this.employeesService.findAllEmployee();
  }

  @Get('page')
  getEmployeePage(
    @Query('limit') limit: unknown,
    @Query('after') after: unknown,
  ) {
    const pageLimit = readPageLimit(limit);
    const afterId = after === undefined ? undefined : readCursorId(after);
    return this.employeesService.findPage(pageLimit, afterId);
  }

  @Post()
  createEmployee(@Body() dto: CreateEmployeeDto) {
    return this.employeesService.createEmployee(dto);
  }

  @Put(':id')
  updateEmployee(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: CreateEmployeeDto,
  ) {
    return this.employeesService.updateEmployee(id, dto);
  }

  @Put(':id/initial-password')
  @HttpCode(204)
  setInitialPassword(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: SetInitialPasswordDto,
  ) {
    return this.employeesService.setInitialPassword(id, dto.password);
  }

  @Delete(':id')
  @HttpCode(204)
  deleteEmployee(@Param('id', ParseIntPipe) id: number) {
    return this.employeesService.deleteEmployee(id);
  }
}
