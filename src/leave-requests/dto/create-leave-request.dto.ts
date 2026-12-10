import { IsDateString, IsIn, IsOptional, IsString, Matches, MaxLength } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateLeaveRequestDto {
  @ApiProperty({ description: 'Ngày bắt đầu nghỉ', example: '2026-12-20', format: 'date' })
  @IsDateString({ strict: true })
  @Matches(/^\d{4}-\d{2}-\d{2}$/)
  startDate: string;

  @ApiProperty({ description: 'Ngày kết thúc nghỉ', example: '2026-12-21', format: 'date' })
  @IsDateString({ strict: true })
  @Matches(/^\d{4}-\d{2}-\d{2}$/)
  endDate: string;

  @ApiProperty({ description: 'Loại nghỉ phép', enum: ['SICK', 'CASUAL', 'VACATION'], example: 'VACATION' })
  @IsIn(['SICK', 'CASUAL', 'VACATION'])
  type: 'SICK' | 'CASUAL' | 'VACATION';

  @ApiPropertyOptional({ description: 'Lý do nghỉ', example: 'Nghỉ phép cá nhân' })
  @IsOptional()
  @IsString()
  @MaxLength(2000)
  reason?: string;
}
