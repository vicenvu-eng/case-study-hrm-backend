import { Body, Controller, Param, ParseIntPipe, Patch, Post, Req } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Role } from '../auth/role.enum.js';
import { Roles } from '../auth/roles.decorator.js';
import { CreateLeaveRequestDto } from './dto/create-leave-request.dto.js';
import { LeaveRequestsService } from './leave-requests.service.js';

interface AuthenticatedRequest { user: { id: number; role: Role } }

@ApiTags('Leave requests')
@ApiBearerAuth()
@Controller('leave-requests')
export class LeaveRequestsController {
  constructor(private readonly leaveRequestsService: LeaveRequestsService) {}

  @Post()
  create(@Req() request: AuthenticatedRequest, @Body() dto: CreateLeaveRequestDto) {
    return this.leaveRequestsService.create(request.user.id, dto);
  }

  @Roles(Role.MANAGER)
  @Patch(':id/approve-manager')
  approveManager(@Param('id', ParseIntPipe) id: number, @Req() request: AuthenticatedRequest) {
    return this.leaveRequestsService.approveManager(id, request.user.id, request.user.role === Role.ADMIN);
  }

  @Roles(Role.HR_MANAGER)
  @Patch(':id/approve-hr')
  approveHr(@Param('id', ParseIntPipe) id: number, @Req() request: AuthenticatedRequest) {
    return this.leaveRequestsService.approveHr(id, request.user.id);
  }
}
