import { IsString, Matches } from 'class-validator';

export class RefreshTokenDto {
  @IsString()
  @Matches(/^[a-f0-9]{64}$/, {
    message: 'refresh_token không đúng định dạng',
  })
  refresh_token: string;
}