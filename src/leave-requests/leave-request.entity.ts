import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import type { Relation } from 'typeorm';

import { Employee } from '../employees/employee.entity.js';

@Entity('leave_requests')
export class LeaveRequest {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => Employee, {
    nullable: true,
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'employee_id' })
  employee: Relation<Employee> | null;

  @Column({ name: 'start_date', type: 'date' })
  startDate: string;

  @Column({ name: 'end_date', type: 'date' })
  endDate: string;

  @Column({ type: 'varchar', length: 20, nullable: true })
  type: 'SICK' | 'CASUAL' | 'VACATION' | null;

  @Column({
    type: 'varchar',
    length: 30,
    default: 'PENDING',
    nullable: true,
  })
  status:
    | 'PENDING'
    | 'APPROVED_BY_MANAGER'
    | 'APPROVED_BY_HR'
    | 'REJECTED'
    | null;

  @Column({ type: 'text', nullable: true })
  reason: string | null;

  @ManyToOne(() => Employee, { nullable: true })
  @JoinColumn({ name: 'approved_by_manager_id' })
  approvedByManager: Relation<Employee> | null;

  @ManyToOne(() => Employee, { nullable: true })
  @JoinColumn({ name: 'approved_by_hr_id' })
  approvedByHr: Relation<Employee> | null;
}