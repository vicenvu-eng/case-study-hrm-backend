import { BadRequestException, ConflictException, NotFoundException } from '@nestjs/common';
import { QueryFailedError } from 'typeorm';
import { describe, expect, it, jest } from '@jest/globals';
import { DepartmentsService } from './departments.service.js';

describe('DepartmentsService', () => {
  it('creates and lists departments', async () => {
    const value = { id: 1, name: 'IT', location: 'Hanoi' };
    const repo:any = { create: jest.fn().mockReturnValue(value), save: jest.fn<any>().mockResolvedValue(value), find: jest.fn<any>().mockResolvedValue([value]) };
    const service = new DepartmentsService(repo);
    await expect(service.create({name:'IT',location:'Hanoi'})).resolves.toEqual(value);
    await expect(service.findAll()).resolves.toEqual([value]);
  });
  it('updates an existing department', async () => {
    const repo:any = { findOneBy:jest.fn<any>().mockResolvedValue({id:1,name:'IT',location:'Hanoi'}),save:jest.fn<any>().mockImplementation(async (value:any)=>value) };
    await expect(new DepartmentsService(repo).update(1,{location:'Danang'})).resolves.toMatchObject({id:1,location:'Danang'});
  });
  it('rejects an empty update or unknown department', async () => {
    const repo:any = { findOneBy:jest.fn<any>().mockResolvedValueOnce({id:1}).mockResolvedValueOnce(null) };
    const service = new DepartmentsService(repo);
    await expect(service.update(1,{})).rejects.toThrow(BadRequestException);
    await expect(service.update(99,{name:'IT'})).rejects.toThrow(NotFoundException);
  });
  it('reports duplicate names', async () => {
    const repo:any = {create:jest.fn().mockReturnValue({}),save:jest.fn<any>().mockRejectedValue(new QueryFailedError('insert',[],{code:'23505'}))};
    await expect(new DepartmentsService(repo).create({name:'IT',location:'Hanoi'})).rejects.toThrow(ConflictException);
  });
});
