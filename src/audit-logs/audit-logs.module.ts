import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuditLog } from './audit-log.entity.js';
import { AuditLogsController } from './audit-logs.controller.js';
@Module({ imports:[TypeOrmModule.forFeature([AuditLog])],controllers:[AuditLogsController] })
export class AuditLogsModule {}
