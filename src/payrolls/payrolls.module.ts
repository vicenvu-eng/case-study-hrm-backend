import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { Payroll } from './payroll.entity.js';

@Module({
  imports: [TypeOrmModule.forFeature([Payroll])],
})
export class PayrollsModule {}