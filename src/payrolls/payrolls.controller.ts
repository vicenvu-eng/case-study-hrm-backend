import { Body, Controller, Get, Param, ParseIntPipe, Post } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../auth/current-user.decorator.js';
import type { CurrentUserData } from '../auth/current-user.decorator.js';
import { Role } from '../auth/role.enum.js';
import { Roles } from '../auth/roles.decorator.js';
import { ProcessPayrollDto } from './dto/process-payroll.dto.js';
import { PayrollsService } from './payrolls.service.js';

@ApiTags('Payrolls')
@ApiBearerAuth()
@Controller('payrolls')
export class PayrollsController {
  constructor(private readonly payrollsService: PayrollsService) {}

  @Roles(Role.HR_MANAGER, Role.ADMIN)
  @Post('process')
  process(@Body() dto: ProcessPayrollDto, @CurrentUser() user: CurrentUserData) {
    return this.payrollsService.process(dto, user.id);
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number, @CurrentUser() user: CurrentUserData) {
    return this.payrollsService.findOne(id, user);
  }
}
