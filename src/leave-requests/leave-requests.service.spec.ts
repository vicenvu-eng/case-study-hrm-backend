import { BadRequestException, ConflictException, ForbiddenException, NotFoundException } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { describe, expect, it, jest } from '@jest/globals';
import { LeaveRequestsService } from './leave-requests.service.js';

describe('LeaveRequestsService', () => {
  it('từ chối đơn có ngày kết thúc trước ngày bắt đầu', async () => {
    const service = new LeaveRequestsService({} as DataSource);
    await expect(service.create(1, { startDate: '2026-12-12', endDate: '2026-12-11', type: 'SICK' })).rejects.toThrow(BadRequestException);
  });

  it('chỉ cho quản lý trực tiếp duyệt', async () => {
    const query = jest.fn().mockResolvedValueOnce([{ id: 1, employee_id: 2, status: 'PENDING' }]).mockResolvedValueOnce([{ manager_id: 3 }]);
    const dataSource = { transaction: (fn: (manager: unknown) => unknown) => fn({ query }) } as unknown as DataSource;
    await expect(new LeaveRequestsService(dataSource).approveManager(1, 4)).rejects.toThrow(ForbiddenException);
  });

  it('không cho HR duyệt trước quản lý', async () => {
    const query = jest.fn().mockResolvedValueOnce([{ id: 1, employee_id: 2, status: 'PENDING' }]);
    const dataSource = { transaction: (fn: (manager: unknown) => unknown) => fn({ query }) } as unknown as DataSource;
    await expect(new LeaveRequestsService(dataSource).approveHr(1, 3)).rejects.toThrow(ConflictException);
  });

  it('báo không tìm thấy đơn', async () => {
    const query = jest.fn().mockResolvedValueOnce([]);
    const dataSource = { transaction: (fn: (manager: unknown) => unknown) => fn({ query }) } as unknown as DataSource;
    await expect(new LeaveRequestsService(dataSource).approveHr(99, 3)).rejects.toThrow(NotFoundException);
  });

  it('HR duyệt sau quản lý và trả về đơn đã cập nhật', async () => {
    const result = { id: 1, status: 'APPROVED_BY_HR' };
    const query = jest.fn().mockResolvedValueOnce([{ id: 1, employee_id: 2, status: 'APPROVED_BY_MANAGER' }]).mockResolvedValueOnce([[result], 1]);
    const dataSource = { transaction: (fn: (manager: unknown) => unknown) => fn({ query }) } as unknown as DataSource;
    await expect(new LeaveRequestsService(dataSource).approveHr(1, 3)).resolves.toEqual(result);
  });
  it('cho Admin duyệt cấp quản lý kể cả khi không phải quản lý trực tiếp', async () => {
    const result = { id: 1, status: 'APPROVED_BY_MANAGER' };
    const query = jest.fn().mockResolvedValueOnce([{ id: 1, employee_id: 2, status: 'PENDING' }]).mockResolvedValueOnce([{ manager_id: 3 }]).mockResolvedValueOnce([[result], 1]);
    const dataSource = { transaction: (fn: (manager: unknown) => unknown) => fn({ query }) } as unknown as DataSource;
    await expect(new LeaveRequestsService(dataSource).approveManager(1, 4, true)).resolves.toEqual(result);
  });
});
