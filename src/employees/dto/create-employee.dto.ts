import {
  IsEmail,
  IsInt,
  IsOptional,
  Min,
  IsNotEmpty,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateEmployeeDto {
  @ApiPropertyOptional({ description: 'ID phòng ban', example: 1 })
  @IsOptional()
  @IsInt()
  @Min(1)
  departmentId?: number;

  @ApiPropertyOptional({ description: 'ID chức danh', example: 1 })
  @IsOptional()
  @IsInt()
  @Min(1)
  jobTitleId?: number;

  @ApiPropertyOptional({ description: 'ID quản lý trực tiếp', example: 1 })
  @IsOptional()
  @IsInt()
  @Min(1)
  managerId?: number;

  @ApiProperty({ description: 'Tên nhân viên', example: 'An' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(50)
  firstName: string;

  @ApiProperty({ description: 'Họ nhân viên', example: 'Nguyen' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(50)
  lastName: string;

  @ApiProperty({ description: 'Email đăng nhập', example: 'an@example.com' })
  @IsEmail()
  @MaxLength(150)
  email: string;

  @ApiProperty({ description: 'Mật khẩu ban đầu', example: 'example-password', writeOnly: true })
  @IsString()
  @MinLength(8)
  @MaxLength(72)
  password: string;
}
