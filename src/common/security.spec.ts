import { BadRequestException } from '@nestjs/common';
import { of, firstValueFrom } from 'rxjs';
import { describe, it, expect, jest } from '@jest/globals';
import { RolesGuard } from '../auth/roles.guard.js';
import { Role } from '../auth/role.enum.js';
import { HttpExceptionFilter } from './http-exception.filter.js';
import { ResponseInterceptor } from './response.interceptor.js';

describe('Security and response handling', () => {
  const ctx = (user:any) => ({ getHandler:()=>()=>{}, getClass:()=>class{}, switchToHttp:()=>({ getRequest:()=>({user}), getResponse:()=>({statusCode:201}) }) });
  it('allows public roles and checks restricted roles', () => {
    const reflector:any = { getAllAndOverride:jest.fn().mockReturnValue(undefined) };
    const guard = new RolesGuard(reflector);
    expect(guard.canActivate(ctx(undefined) as any)).toBe(true);
    reflector.getAllAndOverride.mockReturnValue([Role.HR_MANAGER]);
    expect(guard.canActivate(ctx({role:Role.USER}) as any)).toBe(false);
    expect(guard.canActivate(ctx(undefined) as any)).toBe(false);
    expect(guard.canActivate(ctx({role:Role.HR_MANAGER}) as any)).toBe(true);
  });
  it('formats successful responses with status and timestamp', async () => {
    const value = await firstValueFrom(new ResponseInterceptor().intercept(ctx(null) as any, { handle:()=>of({id:1}) }));
    expect(value).toMatchObject({success:true,statusCode:201,data:{id:1},timestamp:expect.any(String)});
  });
  it('formats validation exceptions without leaking internals', () => {
    const response:any = { status:jest.fn().mockReturnThis(), json:jest.fn() };
    const host:any = { switchToHttp:()=>({getResponse:()=>response}) };
    new HttpExceptionFilter().catch(new BadRequestException('Dữ liệu không hợp lệ'), host);
    expect(response.status).toHaveBeenCalledWith(400);
    expect(response.json).toHaveBeenCalledWith(expect.objectContaining({success:false,statusCode:400,message:'Dữ liệu không hợp lệ'}));
  });
});
