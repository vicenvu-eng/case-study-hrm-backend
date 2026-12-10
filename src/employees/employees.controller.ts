import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
 } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';

import { Role } from '../auth/role.enum.js';
import { Roles } from '../auth/roles.decorator.js';
import { CurrentUser } from '../auth/current-user.decorator.js';
import type { CurrentUserData } from '../auth/current-user.decorator.js';
import { EmployeeQueryDto } from './dto/employee-query.dto.js';
import { EmployeesService } from './employees.service.js';

import { CreateEmployeeDto } from './dto/create-employee.dto.js';
import { UpdateEmployeeDto } from './dto/update-employee.dto.js';
import { UpdateBaseSalaryDto } from './dto/update-base-salary.dto.js';

@ApiTags('Employees')
@ApiBearerAuth()
@Controller('employees')
export class EmployeesController {
  constructor(private readonly employeesService: EmployeesService) {}

  @Roles(Role.HR_MANAGER, Role.ADMIN)
  @Get()
  findAll(@Query() query: EmployeeQueryDto) {
    return this.employeesService.findAll(query);
  }
  
  @Roles(Role.HR_MANAGER, Role.ADMIN)
@Post()
create(@Body() dto: CreateEmployeeDto, @CurrentUser() actor: CurrentUserData) {
  return this.employeesService.create(dto, actor.id);
}

@Roles(Role.HR_MANAGER, Role.ADMIN)
@Patch(':id')
update(
  @Param('id', ParseIntPipe) id: number,
  @Body() dto: UpdateEmployeeDto,
  @CurrentUser() actor: CurrentUserData,
) {
  return this.employeesService.update(id, dto, actor.id);
}

  @Roles(Role.HR_MANAGER, Role.ADMIN)
  @Delete(':id')
  terminate(@Param('id', ParseIntPipe) id: number, @CurrentUser() actor: CurrentUserData) {
    return this.employeesService.terminate(id, actor.id);
  }

  @Roles(Role.HR_MANAGER, Role.ADMIN)
  @Patch(':id/base-salary')
  updateBaseSalary(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateBaseSalaryDto,
    @CurrentUser() actor: CurrentUserData,
  ) {
    return this.employeesService.updateBaseSalary(id, dto.baseSalary, actor.id);
  }
}
