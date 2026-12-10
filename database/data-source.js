import 'reflect-metadata';
import { DataSource } from 'typeorm';

import { CreateDepartments1730000000000 } from './migrations/1730000000000-CreateDepartments.js';
import { CreateJobTitles1730000000001 } from './migrations/1730000000001-CreateJobTitles.js';
import { CreateEmployees1730000000002 } from './migrations/1730000000002-CreateEmployees.js';
import { CreateLeaveRequests1730000000003 } from './migrations/1730000000003-CreateLeaveRequests.js';
import { CreatePayrolls1730000000004 } from './migrations/1730000000004-CreatePayrolls.js';
import { CreateAuditLogs1730000000005 } from './migrations/1730000000005-CreateAuditLogs.js';
import { CreateRefreshTokens1730000000006 } from './migrations/1730000000006-CreateRefreshTokens.js';
import { AddAuditTriggers1730000000007 } from './migrations/1730000000007-AddAuditTriggers.js';
import { EmployeeBaseSalary1730000000008 } from './migrations/1730000000008-EmployeeBaseSalary.js';

export default new DataSource({
  type: 'postgres',
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT || 5432),
  username: process.env.DB_USERNAME,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,

  synchronize: false,
  migrations: [
    CreateDepartments1730000000000,
    CreateJobTitles1730000000001,
    CreateEmployees1730000000002,
    CreateLeaveRequests1730000000003,
    CreatePayrolls1730000000004,
    CreateAuditLogs1730000000005,
    CreateRefreshTokens1730000000006,
    AddAuditTriggers1730000000007,
    EmployeeBaseSalary1730000000008,
  ],
});
