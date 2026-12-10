import { NotFoundException } from '@nestjs/common';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Test } from '@nestjs/testing';
import { describe, expect, it, jest } from '@jest/globals';
import { Employee } from '../employees/employee.entity.js';
import { ProfileController } from './profile.controller.js';

describe('ProfileController', () => {
  it('chỉ lấy hồ sơ của người dùng hiện tại', async () => {
    const findOne = jest.fn().mockResolvedValue({ id: 1, email: 'user@example.com' });
    const module = await Test.createTestingModule({ controllers: [ProfileController], providers: [
      { provide: getRepositoryToken(Employee), useValue: { findOne } },
    ] }).compile();
    const controller = module.get(ProfileController);
    const user = { id: 1, email: 'user@example.com', role: 'USER' };
    await expect(controller.getProfile(user)).resolves.toEqual({ id: 1, email: user.email });
    expect(findOne).toHaveBeenCalledWith(expect.objectContaining({ where: { id: 1, status: 'ACTIVE' } }));
    findOne.mockResolvedValue(null);
    await expect(controller.getProfile(user)).rejects.toThrow(NotFoundException);
    await module.close();
  });
});
