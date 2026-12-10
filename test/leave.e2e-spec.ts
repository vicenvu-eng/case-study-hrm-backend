import 'reflect-metadata';
import { config as loadEnvironment } from 'dotenv';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { Client } from 'pg';
import { randomBytes } from 'node:crypto';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from '@jest/globals';

describe('Authentication and leave approval (e2e)', () => {
  let app: INestApplication;
  let admin: Client;
  let dataSource: any;
  let originalDb: string | undefined;
  let testDb: string;
  let created = false;

  beforeAll(async () => {
    loadEnvironment({ path: '.env' });
    originalDb = process.env.DB_NAME;
    testDb = `hrm_e2e_${randomBytes(8).toString('hex')}`;
    admin = new Client({ host: process.env.DB_HOST, port: Number(process.env.DB_PORT || 5432), user: process.env.DB_USERNAME, password: process.env.DB_PASSWORD, database: originalDb });
    await admin.connect();
    await admin.query(`CREATE DATABASE "${testDb}"`);
    created = true;
    process.env.DB_NAME = testDb;
    dataSource = (await import('../database/data-source.js')).default;
    await dataSource.initialize();
    await dataSource.runMigrations();
    const { AppModule } = await import('../src/app.module.js');
    const fixture = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = fixture.createNestApplication();
    app.useGlobalPipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }));
    await app.init();
  }, 60000);

  afterAll(async () => {
    if (app) await app.close();
    if (dataSource?.isInitialized) await dataSource.destroy();
    process.env.DB_NAME = originalDb;
    if (admin) {
      if (created && /^hrm_e2e_[a-f0-9]{16}$/.test(testDb)) await admin.query(`DROP DATABASE "${testDb}"`);
      await admin.end();
    }
  }, 30000);

  it('logs in and approves a leave request in two stages', async () => {
    const server = app.getHttpServer();
    const password = 'example-password';
    const createUser = async (email: string) => (await request(server).post('/auth/register').send({ firstName:'Test', lastName:'User', email, password }).expect(201)).body;
    const employee = await createUser('employee@example.test');
    const manager = await createUser('manager@example.test');
    const hr = await createUser('hr@example.test');
    const adminUser = await createUser('admin@example.test');
    await dataSource.query("UPDATE employees SET role='ADMIN' WHERE id=$1", [adminUser.id]);
    await dataSource.query("UPDATE employees SET role='MANAGER' WHERE id=$1", [manager.id]);
    await dataSource.query("UPDATE employees SET role='HR_MANAGER' WHERE id=$1", [hr.id]);
    await dataSource.query('UPDATE employees SET manager_id=$1 WHERE id=$2', [manager.id, employee.id]);
    const login = async (email:string) => (await request(server).post('/auth/login').send({ email, password }).expect(201)).body.access_token;
    const userToken = await login('employee@example.test');
    const managerToken = await login('manager@example.test');
    const hrToken = await login('hr@example.test');
    expect(userToken).toBeTruthy();
    const adminToken = await login('admin@example.test');
    await request(server).get('/audit-logs').set('Authorization', `Bearer ${userToken}`).expect(403);
    await request(server).get('/departments').set('Authorization', `Bearer ${userToken}`).expect(403);
    const department = (await request(server).post('/departments').set('Authorization', `Bearer ${adminToken}`).send({ name:'Engineering', location:'Hanoi', budget:'1000.00' }).expect(201)).body;
    expect(department.name).toBe('Engineering');
    await request(server).get('/audit-logs').set('Authorization', `Bearer ${adminToken}`).expect(200);
    const leave = (await request(server).post('/leave-requests').set('Authorization', `Bearer ${userToken}`).send({ startDate:'2095-01-02', endDate:'2095-01-03', type:'CASUAL' }).expect(201)).body;
    expect(leave.status).toBe('PENDING');
    expect(leave.start_date).toBe('2095-01-02');
    expect(leave.end_date).toBe('2095-01-03');
    await request(server).patch(`/leave-requests/${leave.id}/approve-hr`).set('Authorization', `Bearer ${adminToken}`).expect(409);
    await request(server).patch(`/leave-requests/${leave.id}/approve-hr`).set('Authorization', `Bearer ${hrToken}`).expect(409);
    const approved = (await request(server).patch(`/leave-requests/${leave.id}/approve-manager`).set('Authorization', `Bearer ${adminToken}`).expect(200)).body;
    expect(approved.status).toBe('APPROVED_BY_MANAGER');
    expect(approved.start_date).toBe('2095-01-02');
    const final = (await request(server).patch(`/leave-requests/${leave.id}/approve-hr`).set('Authorization', `Bearer ${adminToken}`).expect(200)).body;
    expect(final.status).toBe('APPROVED_BY_HR');
    expect(final.end_date).toBe('2095-01-03');
    await dataSource.query("UPDATE employees SET base_salary=2600 WHERE status='ACTIVE'");
    const payrollResult = (await request(server).post('/payrolls/process').set('Authorization', `Bearer ${adminToken}`).send({pay_period_start:'2095-01-01',pay_period_end:'2095-01-31'}).expect(201)).body;
    expect(payrollResult.payrolls[0].pay_period_start).toBe('2095-01-01');
    expect(payrollResult.payrolls[0].pay_period_end).toBe('2095-01-31');
    const payroll = (await request(server).get(`/payrolls/${payrollResult.payrolls[0].id}`).set('Authorization', `Bearer ${adminToken}`).expect(200)).body;
    expect(payroll.pay_period_start).toBe('2095-01-01');
    expect(payroll.pay_period_end).toBe('2095-01-31');
  }, 30000);
});


