import { Controller, Get } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Repository } from 'typeorm';
import { Role } from '../auth/role.enum.js';
import { Roles } from '../auth/roles.decorator.js';
import { AuditLog } from './audit-log.entity.js';
@ApiTags('Audit logs') @ApiBearerAuth() @Roles(Role.ADMIN) @Controller('audit-logs')
export class AuditLogsController {
 constructor(@InjectRepository(AuditLog) private readonly repo:Repository<AuditLog>) {}
 @Get() findAll() { return this.repo.find({ order:{timestamp:'DESC', id:'DESC'}, take:100 }); }
}
