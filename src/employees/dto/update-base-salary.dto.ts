import { ApiProperty } from '@nestjs/swagger';
import { IsString, Matches } from 'class-validator';

export class UpdateBaseSalaryDto {
  @ApiProperty({ description: 'Lương cơ bản dương, tối đa hai chữ số thập phân', example: '12000000.00' })
  @IsString()
  @Matches(/^(?!0+(?:\.0{1,2})?$)\d{1,8}(?:\.\d{1,2})?$/, { message: 'baseSalary phải là số dương hợp lệ với tối đa hai chữ số thập phân' })
  baseSalary: string;
}
