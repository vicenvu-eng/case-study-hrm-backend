import { ApiProperty } from '@nestjs/swagger';
import { IsDateString, Matches } from 'class-validator';

export class ProcessPayrollDto {
  @ApiProperty({ description: 'Ngày bắt đầu kỳ lương', example: '2026-12-01', format: 'date' })
  @IsDateString({ strict: true })
  @Matches(/^\d{4}-\d{2}-\d{2}$/)
  pay_period_start: string;

  @ApiProperty({ description: 'Ngày kết thúc kỳ lương', example: '2026-12-31', format: 'date' })
  @IsDateString({ strict: true })
  @Matches(/^\d{4}-\d{2}-\d{2}$/)
  pay_period_end: string;
}
