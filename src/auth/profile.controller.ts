import { Controller, Get, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';

import { Employee } from '../employees/employee.entity.js';
import { CurrentUser } from './current-user.decorator.js';
import type { CurrentUserData } from './current-user.decorator.js';
import { Role } from './role.enum.js';
import { Roles } from './roles.decorator.js';

@ApiTags('Profile')
@ApiBearerAuth()
@Controller()
export class ProfileController {
  constructor(
    @InjectRepository(Employee)
    private readonly employeesRepository: Repository<Employee>,
  ) {}

  @Get('profile')
  async getProfile(@CurrentUser() user: CurrentUserData) {
    const employee = await this.employeesRepository.findOne({
      where: { id: user.id, status: 'ACTIVE' },
      relations: { department: true, jobTitle: true },
    });
    if (!employee) throw new NotFoundException('Không tìm thấy nhân viên');
    return employee;
  }

  @Roles(Role.HR_MANAGER, Role.ADMIN)
  @Get('roles-check')
  checkRoles() {
    return { message: 'Bạn có quyền HR_MANAGER hoặc ADMIN' };
  }
}
