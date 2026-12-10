import { BadRequestException, ConflictException, ForbiddenException } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { describe, expect, it, jest } from '@jest/globals';
import { PayrollsService } from './payrolls.service.js';

const period = { pay_period_start: '2026-12-01', pay_period_end: '2026-12-31' };

describe('PayrollsService', () => {
  it('từ chối kỳ lương ngược ngày', async () => {
    const service = new PayrollsService({} as DataSource);
    await expect(service.process({ pay_period_start: '2026-12-31', pay_period_end: '2026-12-01' }, 1)).rejects.toThrow(BadRequestException);
  });
  it('không tạo lương khi thiếu lương cơ bản', async () => {
    const query = jest.fn().mockResolvedValueOnce([]).mockResolvedValueOnce([]).mockResolvedValueOnce([{ id: 1, base_salary: null }]);
    const dataSource = { transaction: (fn: (value: unknown) => unknown) => fn({ query }) } as unknown as DataSource;
    await expect(new PayrollsService(dataSource).process(period, 1)).rejects.toThrow(BadRequestException);
  });
  it('không xử lý trùng kỳ đã tồn tại', async () => {
    const query = jest.fn().mockResolvedValueOnce([]).mockResolvedValueOnce([]).mockResolvedValueOnce([{ id: 1, base_salary: '100.00' }]).mockResolvedValueOnce([{ id: 1 }]);
    const dataSource = { transaction: (fn: (value: unknown) => unknown) => fn({ query }) } as unknown as DataSource;
    await expect(new PayrollsService(dataSource).process(period, 1)).rejects.toThrow(ConflictException);
  });
  it('không cho nhân viên xem lương người khác', async () => {
    const dataSource = { query: jest.fn().mockResolvedValue([{ id: 5, employee_id: 2 }]) } as unknown as DataSource;
    await expect(new PayrollsService(dataSource).findOne(5, { id: 1, role: 'USER' })).rejects.toThrow(ForbiddenException);
    await expect(new PayrollsService(dataSource).findOne(5, { id: 2, role: 'USER' })).resolves.toMatchObject({ id: 5 });
  });
});
