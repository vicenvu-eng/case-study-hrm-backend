import { 
    Controller, 
    Get, 
    Req,
} from '@nestjs/common';

interface AuthenticatedRequest {
  user: {
    id: number;
    email: string;
    role: string;
  };
}

@Controller()
export class ProfileController {
  @Get('profile')
  getProfile(@Req() request: AuthenticatedRequest) {
    return request.user;
  }
}