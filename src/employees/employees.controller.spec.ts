import { Test } from '@nestjs/testing';
import { describe, it, expect, jest } from '@jest/globals';
import { EmployeesController } from './employees.controller.js';
import { EmployeesService } from './employees.service.js';

describe('EmployeesController', () => {
  it('chuyển yêu cầu ngừng hoạt động sang service', async () => {
    const terminate = jest.fn().mockResolvedValue({ id: 4, status: 'TERMINATED' });
    const module = await Test.createTestingModule({ controllers: [EmployeesController],
      providers: [{ provide: EmployeesService, useValue: { terminate } }],
    }).compile();
    const actor = { id: 3, email: 'hr@example.com', role: 'HR_MANAGER' };
    await expect(module.get(EmployeesController).terminate(4, actor)).resolves.toEqual({ id: 4, status: 'TERMINATED' });
    expect(terminate).toHaveBeenCalledWith(4, 3);
    await module.close();
  });
});
