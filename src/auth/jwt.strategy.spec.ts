import { UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Test } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { describe, expect, it, jest } from '@jest/globals';

import { Employee } from '../employees/employee.entity.js';
import { JwtStrategy } from './jwt.strategy.js';

describe('JwtStrategy', () => {
  it('dùng role hiện tại và từ chối nhân viên đã ngừng hoạt động', async () => {
    const employee = { id: 1, email: 'user@example.com', role: 'USER', status: 'ACTIVE' };
    const repository = { findOneBy: jest.fn().mockResolvedValue(employee) };
    const module = await Test.createTestingModule({ providers: [JwtStrategy,
      { provide: ConfigService, useValue: { getOrThrow: () => 'local-test-secret' } },
      { provide: getRepositoryToken(Employee), useValue: repository },
    ] }).compile();
    const strategy = module.get(JwtStrategy);
    const oldToken = { sub: 1, email: 'old@example.com', role: 'ADMIN', iat: 1, exp: 2 };
    await expect(strategy.validate(oldToken)).resolves.toEqual({ id: 1, email: employee.email, role: 'USER' });
    repository.findOneBy.mockResolvedValue({ ...employee, status: 'TERMINATED' });
    await expect(strategy.validate(oldToken)).rejects.toThrow(UnauthorizedException);
    repository.findOneBy.mockResolvedValue(null);
    await expect(strategy.validate(oldToken)).rejects.toThrow(UnauthorizedException);
    await module.close();
  });
});
