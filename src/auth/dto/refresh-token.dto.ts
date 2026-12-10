import { IsString, Matches } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class RefreshTokenDto {
  @ApiProperty({ description: 'Refresh token nhận khi đăng nhập', example: 'a'.repeat(64), writeOnly: true })
  @IsString()
  @Matches(/^[a-f0-9]{64}$/, {
    message: 'refresh_token không đúng định dạng',
  })
  refresh_token: string;
}
