import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import type { Relation } from 'typeorm';

import { Employee } from '../employees/employee.entity.js';

@Entity('payrolls')
export class Payroll {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => Employee, {
    nullable: true,
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'employee_id' })
  employee: Relation<Employee> | null;

  @Column({
    name: 'base_salary',
    type: 'numeric',
    precision: 10,
    scale: 2,
    nullable: true,
  })
  baseSalary: string | null;

  @Column({
    type: 'numeric',
    precision: 10,
    scale: 2,
    default: 0,
    nullable: true,
  })
  bonuses: string | null;

  @Column({
    type: 'numeric',
    precision: 10,
    scale: 2,
    default: 0,
    nullable: true,
  })
  deductions: string | null;

  @Column({
    name: 'total_salary',
    type: 'numeric',
    precision: 10,
    scale: 2,
    asExpression: '"base_salary" + "bonuses" - "deductions"',
    generatedType: 'STORED',
    insert: false,
    update: false,
    nullable: true,
  })
  totalSalary: string | null;

  @Column({ name: 'pay_period_start', type: 'date' })
  payPeriodStart: string;

  @Column({ name: 'pay_period_end', type: 'date' })
  payPeriodEnd: string;

  @Column({
    type: 'varchar',
    length: 20,
    default: 'PENDING',
    nullable: true,
  })
  status: 'PENDING' | 'PAID' | null;

  @CreateDateColumn({
    name: 'created_at',
    type: 'timestamp',
    nullable: true,
  })
  createdAt: Date | null;
}