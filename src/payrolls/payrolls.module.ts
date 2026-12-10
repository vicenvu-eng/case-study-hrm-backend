import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Payroll } from './payroll.entity.js';
import { PayrollsController } from './payrolls.controller.js';
import { PayrollsService } from './payrolls.service.js';

@Module({
  imports: [TypeOrmModule.forFeature([Payroll])],
  controllers: [PayrollsController],
  providers: [PayrollsService],
})
export class PayrollsModule {}
