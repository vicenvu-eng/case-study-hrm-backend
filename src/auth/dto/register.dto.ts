import {
  IsEmail,
  IsNotEmpty,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class RegisterDto {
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

  @ApiProperty({ description: 'Mật khẩu có từ 8 đến 72 ký tự', example: 'example-password', writeOnly: true })
  @IsString()
  @MinLength(8)
  @MaxLength(72)
  password: string;
}
