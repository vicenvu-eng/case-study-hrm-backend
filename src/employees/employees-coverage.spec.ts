import { BadRequestException, ConflictException, NotFoundException } from '@nestjs/common';
import { QueryFailedError } from 'typeorm';
import { describe, it, expect, jest, beforeEach } from '@jest/globals';
import * as bcrypt from 'bcrypt';
import { EmployeesService } from './employees.service.js';
import { Employee } from './employee.entity.js';

describe('EmployeesService - employee management', () => {
  const employee = () => ({ id: 1, firstName: 'An', lastName: 'Nguyen', email: 'an@example.com', role: 'USER', status: 'ACTIVE' });
  let repo: any;
  let manager: any;
  let service: EmployeesService;
  beforeEach(() => {
    manager = { query: jest.fn().mockResolvedValue([]), save: jest.fn().mockImplementation((_entity, value) => Promise.resolve(value)) };
    repo = { findOneBy: jest.fn().mockResolvedValue(employee()), create: jest.fn().mockImplementation(value => ({ ...value, id: 1, status: 'ACTIVE' })), manager: { transaction: (fn: any) => fn(manager) } };
    service = new EmployeesService(repo);
  });
  it('creates an employee with a hashed password and no password in the response', async () => {
    const result = await service.create({ firstName:'An', lastName:'Nguyen', email:'an@example.com', password:'mypassword' }, 3);
    expect(result).toMatchObject({ id:1, email:'an@example.com', role:'USER' });
    expect(result).not.toHaveProperty('password');
    const saved = manager.save.mock.calls[0][1];
    expect(await bcrypt.compare('mypassword', saved.password)).toBe(true);
    expect(manager.query).toHaveBeenCalledWith(expect.stringContaining('set_config'), ['3']);
  });
  it('reports duplicate email on creation', async () => {
    manager.save.mockRejectedValue(new QueryFailedError('insert', [], { code:'23505' }));
    await expect(service.create({ firstName:'An', lastName:'Nguyen', email:'an@example.com', password:'mypassword' }, 3)).rejects.toThrow(ConflictException);
  });
  it('updates employee fields and hashes a changed password', async () => {
    const result = await service.update(1, { firstName:'Anh', lastName:'Le', email:'anh@example.com', password:'newpassword' }, 3);
    expect(result).toMatchObject({ firstName:'Anh', lastName:'Le', email:'anh@example.com' });
    expect(result).not.toHaveProperty('password');
    expect(await bcrypt.compare('newpassword', manager.save.mock.calls[0][1].password)).toBe(true);
  });
  it('rejects a missing employee and an empty update', async () => {
    await expect(service.update(1, {}, 3)).rejects.toThrow(BadRequestException);
    repo.findOneBy.mockResolvedValue(null);
    await expect(service.update(99, { firstName:'Anh' }, 3)).rejects.toThrow(NotFoundException);
    await expect(service.updateBaseSalary(99, '1000', 3)).rejects.toThrow(NotFoundException);
  });
  it('saves base salary with the actor', async () => {
    await expect(service.updateBaseSalary(1, '2600.00', 3)).resolves.toEqual({ id:1, baseSalary:'2600.00' });
    expect(manager.save).toHaveBeenCalledWith(Employee, expect.objectContaining({ baseSalary:'2600.00' }));
  });
  it('filters and paginates employees', async () => {
    const qb:any = { leftJoinAndSelect:jest.fn().mockReturnThis(), andWhere:jest.fn().mockReturnThis(), orderBy:jest.fn().mockReturnThis(), skip:jest.fn().mockReturnThis(), take:jest.fn().mockReturnThis(), getManyAndCount:jest.fn().mockResolvedValue([[employee()], 1]) };
    repo.createQueryBuilder = jest.fn().mockReturnValue(qb);
    const result = await service.findAll({ page:2, limit:5, name:'An', department:'IT' });
    expect(result).toMatchObject({ page:2, limit:5, total:1 });
    expect(qb.skip).toHaveBeenCalledWith(5);
    expect(qb.andWhere).toHaveBeenCalledTimes(2);
  });
  it('updates department, job title and direct manager', async () => {
    await service.update(1, { departmentId:2, jobTitleId:3, managerId:4 }, 3);
    expect(manager.save).toHaveBeenCalledWith(Employee, expect.objectContaining({ department:{ id:2 }, jobTitle:{ id:3 }, manager:{ id:4 } }));
    await expect(service.update(1, { managerId:1 }, 3)).rejects.toThrow(BadRequestException);
  });
  it('reports unknown department or job title', async () => {
    manager.save.mockRejectedValue(new QueryFailedError('update', [], { code:'23503' }));
    await expect(service.update(1, { jobTitleId:999 }, 3)).rejects.toThrow(BadRequestException);
  });
});
