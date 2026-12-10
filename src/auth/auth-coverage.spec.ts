import { ConflictException, UnauthorizedException } from '@nestjs/common';
import { QueryFailedError } from 'typeorm';
import { describe, it, expect, jest, beforeEach } from '@jest/globals';
import * as bcrypt from 'bcrypt';
import { AuthService } from './auth.service.js';

describe('AuthService - credentials and tokens', () => {
  let repo:any, jwt:any, manager:any, service:AuthService;
  beforeEach(() => {
    repo = { create:jest.fn().mockImplementation(value => ({ ...value, id:1 })), save:jest.fn().mockImplementation(value => Promise.resolve(value)) };
    jwt = { sign:jest.fn().mockReturnValue('signed-access-token') };
    manager = { query:jest.fn().mockResolvedValue([]), findOne:jest.fn() };
    service = new AuthService(repo, jwt, { transaction: (fn:any) => fn(manager) } as any);
  });
  it('registers with a hash and never returns a password', async () => {
    const result = await service.register({ firstName:'An', lastName:'Nguyen', email:'an@example.com', password:'mypassword' });
    expect(result).toMatchObject({ email:'an@example.com', role:'USER' });
    expect(result).not.toHaveProperty('password');
    expect(await bcrypt.compare('mypassword', repo.save.mock.calls[0][0].password)).toBe(true);
  });
  it('rejects a duplicate email', async () => {
    repo.save.mockRejectedValue(new QueryFailedError('insert', [], { code:'23505' }));
    await expect(service.register({ firstName:'An', lastName:'Nguyen', email:'an@example.com', password:'mypassword' })).rejects.toThrow(ConflictException);
  });
  it('checks password and active status on login', async () => {
    const hash = await bcrypt.hash('mypassword', 4);
    const qb:any = { addSelect:jest.fn().mockReturnThis(), where:jest.fn().mockReturnThis(), getOne:jest.fn().mockResolvedValue({ id:1, email:'an@example.com', password:hash, role:'USER', status:'ACTIVE' }) };
    repo.createQueryBuilder = jest.fn().mockReturnValue(qb);
    await expect(service.validateUser('an@example.com', 'mypassword')).resolves.toEqual({ id:1, email:'an@example.com', role:'USER' });
    await expect(service.validateUser('an@example.com', 'wrong')).rejects.toThrow(UnauthorizedException);
    qb.getOne.mockResolvedValue({ status:'TERMINATED' });
    await expect(service.validateUser('an@example.com', 'mypassword')).rejects.toThrow(UnauthorizedException);
  });
  it('creates a signed token and stores only the refresh token hash', async () => {
    const result = await service.login({ id:1, email:'an@example.com', role:'USER' });
    expect(result.access_token).toBe('signed-access-token');
    expect(result.refresh_token).toHaveLength(64);
    expect(manager.query.mock.calls[0][1][1]).not.toBe(result.refresh_token);
    expect(jwt.sign).toHaveBeenCalledWith({ sub:1, email:'an@example.com', role:'USER' });
  });
  it('rejects an invalid or already used refresh token', async () => {
    manager.query.mockResolvedValue([[], 0]);
    await expect(service.refresh('invalid')).rejects.toThrow(UnauthorizedException);
  });
  it('rotates a valid refresh token for an active employee', async () => {
    manager.query.mockResolvedValueOnce([[{employee_id:1}],1]).mockResolvedValueOnce([]);
    manager.findOne.mockResolvedValue({ id:1,email:'an@example.com',role:'USER',status:'ACTIVE' });
    const result = await service.refresh('old-token');
    expect(result.access_token).toBe('signed-access-token');
    expect(result.refresh_token).not.toBe('old-token');
  });
});
