import { NotFoundException } from '@nestjs/common';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Test } from '@nestjs/testing';
import { describe, it, expect, jest } from '@jest/globals';
import { Employee } from './employee.entity.js';
import { EmployeesService } from './employees.service.js';

describe('EmployeesService', () => {
  it('chuyển trạng thái mà không xóa nhân viên', async () => {
    const employee = { id: 4, email: 'an@example.com', status: 'ACTIVE' };
    const manager = { query: jest.fn().mockResolvedValue([]), save: jest.fn().mockResolvedValue(employee) };
    const repo = { findOneBy: jest.fn().mockResolvedValue(employee), manager: { transaction: (fn: (value: typeof manager) => unknown) => fn(manager) } };
    const module = await Test.createTestingModule({ providers: [EmployeesService,
      { provide: getRepositoryToken(Employee), useValue: repo },
    ] }).compile();
    await expect(module.get(EmployeesService).terminate(4, 3)).resolves.toMatchObject({ id: 4, status: 'TERMINATED' });
    expect(manager.query).toHaveBeenCalledWith(expect.stringContaining('set_config'), ['3']);
    expect(manager.save).toHaveBeenCalledWith(Employee, expect.objectContaining({ status: 'TERMINATED' }));
    repo.findOneBy.mockResolvedValue(null);
    await expect(module.get(EmployeesService).terminate(99, 3)).rejects.toThrow(NotFoundException);
    await module.close();
  });
});
