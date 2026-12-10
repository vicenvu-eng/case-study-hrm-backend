import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import type { Relation } from 'typeorm';

import { Department } from '../departments/department.entity.js';
import { JobTitle } from '../job-titles/job-title.entity.js';

@Entity('employees')
export class Employee {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'first_name', type: 'varchar', length: 50 })
  firstName: string;

  @Column({ name: 'last_name', type: 'varchar', length: 50 })
  lastName: string;

  @Column({ type: 'varchar', length: 150, unique: true })
  email: string;

  @Column({ type: 'varchar', length: 255, select: false })
  password: string;

  @Column({ type: 'varchar', length: 20 })
  role: 'USER' | 'MANAGER' | 'HR_MANAGER' | 'ADMIN';

  @Column({ name: 'base_salary', type: 'numeric', precision: 10, scale: 2, nullable: true, select: false })
  baseSalary: string | null;

  @ManyToOne(() => Department, { nullable: true, onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'department_id' })
  department: Relation<Department> | null;

  @ManyToOne(() => JobTitle, { nullable: true, onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'job_title_id' })
  jobTitle: Relation<JobTitle> | null;

  @ManyToOne(() => Employee, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'manager_id' })
  manager: Relation<Employee> | null;

  @Column({ type: 'varchar', length: 20, default: 'ACTIVE', nullable: true })
  status: 'ACTIVE' | 'INACTIVE' | 'TERMINATED' | null;

  @CreateDateColumn({
    name: 'created_at',
    type: 'timestamp',
    nullable: true,
  })
  createdAt: Date | null;
}
