import { Type } from 'class-transformer';
import { ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsInt,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
} from 'class-validator';

export class EmployeeQueryDto {
  @ApiPropertyOptional({ description: 'Trang bắt đầu từ 1', example: 1, default: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page = 1;

  @ApiPropertyOptional({ description: 'Số nhân viên mỗi trang, tối đa 100', example: 10, default: 10 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  limit = 10;

  @ApiPropertyOptional({ description: 'Tìm theo họ tên', example: 'Nguyen' })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  name?: string;

  @ApiPropertyOptional({ description: 'Tìm theo tên phòng ban', example: 'Engineering' })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  department?: string;
}
