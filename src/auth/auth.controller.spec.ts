import { Test } from '@nestjs/testing';
import { describe, it, expect, jest } from '@jest/globals';
import { AuthController } from './auth.controller.js';
import { AuthService } from './auth.service.js';

describe('AuthController', () => {
  it('chuyển dữ liệu đăng ký sang service', async () => {
    const register = jest.fn().mockResolvedValue({ id: 1 });
    const module = await Test.createTestingModule({
      controllers: [AuthController],
      providers: [{ provide: AuthService, useValue: { register } }],
    }).compile();
    const dto = { firstName: 'An', lastName: 'Nguyen', email: 'an@example.com', password: 'mypassword' };
    await expect(module.get(AuthController).register(dto)).resolves.toEqual({ id: 1 });
    expect(register).toHaveBeenCalledWith(dto);
    await module.close();
  });
});
