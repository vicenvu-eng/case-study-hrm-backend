import { UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Test } from '@nestjs/testing';
import { DataSource } from 'typeorm';
import { describe, it, expect, jest } from '@jest/globals';
import { Employee } from '../employees/employee.entity.js';
import { AuthService } from './auth.service.js';

describe('AuthService', () => {
  it('từ chối đăng nhập khi không tìm thấy tài khoản', async () => {
    const qb = { addSelect: jest.fn().mockReturnThis(), where: jest.fn().mockReturnThis(), getOne: jest.fn().mockResolvedValue(null) };
    const module = await Test.createTestingModule({ providers: [AuthService,
      { provide: getRepositoryToken(Employee), useValue: { createQueryBuilder: () => qb } },
      { provide: JwtService, useValue: {} }, { provide: DataSource, useValue: {} },
    ] }).compile();
    await expect(module.get(AuthService).validateUser('missing@example.com', 'password')).rejects.toThrow(UnauthorizedException);
    await module.close();
  });
});
