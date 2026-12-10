import { BadRequestException, ConflictException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { Role } from '../auth/role.enum.js';
import { ProcessPayrollDto } from './dto/process-payroll.dto.js';

interface PayrollUser { id: number; role: string }
interface EmployeeSalary { id: number; base_salary: string | null }

@Injectable()
export class PayrollsService {
  constructor(private readonly dataSource: DataSource) {}

  async process(dto: ProcessPayrollDto, actorId: number) {
    if (dto.pay_period_end < dto.pay_period_start) throw new BadRequestException('Ngày kết thúc không được trước ngày bắt đầu');
    return this.dataSource.transaction(async (manager) => {
      await manager.query('SELECT pg_advisory_xact_lock($1, $2)', [481516, 2342]);
      await manager.query("SELECT set_config('app.current_user_id', $1, true)", [String(actorId)]);
      const employees: EmployeeSalary[] = await manager.query("SELECT id, base_salary FROM employees WHERE status = 'ACTIVE' ORDER BY id FOR UPDATE");
      if (employees.some((employee) => employee.base_salary === null)) {
        throw new BadRequestException('Cần cấu hình lương cơ bản cho tất cả nhân viên đang hoạt động');
      }
      const existing: { id: number }[] = await manager.query(
        `SELECT p.id FROM payrolls p JOIN employees e ON e.id = p.employee_id
         WHERE e.status = 'ACTIVE' AND p.pay_period_start = $1 AND p.pay_period_end = $2 LIMIT 1`,
        [dto.pay_period_start, dto.pay_period_end],
      );
      if (existing.length) throw new ConflictException('Kỳ lương đã được xử lý');

      const rows = await manager.query(
        `INSERT INTO payrolls (employee_id, base_salary, bonuses, deductions, pay_period_start, pay_period_end)
         SELECT e.id, e.base_salary, 0,
           ROUND(e.base_salary * (
             SELECT COUNT(DISTINCT d.day::date)
             FROM leave_requests l
             CROSS JOIN LATERAL generate_series(
               GREATEST(l.start_date, $1::date)::timestamp,
               LEAST(l.end_date, $2::date)::timestamp,
               INTERVAL '1 day'
             ) AS d(day)
             WHERE l.employee_id = e.id AND l.status IS DISTINCT FROM 'APPROVED_BY_HR'
               AND l.start_date <= $2::date AND l.end_date >= $1::date
           ) / 26, 2), $1::date, $2::date
         FROM employees e WHERE e.status = 'ACTIVE'
         RETURNING id, employee_id, base_salary, bonuses, deductions, total_salary, pay_period_start::text AS pay_period_start, pay_period_end::text AS pay_period_end, status`,
        [dto.pay_period_start, dto.pay_period_end],
      );
      return { count: rows.length, payrolls: rows };
    });
  }

  async findOne(id: number, user: PayrollUser) {
    const rows = await this.dataSource.query('SELECT *, pay_period_start::text AS pay_period_start, pay_period_end::text AS pay_period_end FROM payrolls WHERE id = $1', [id]);
    const payroll = rows[0];
    if (!payroll) throw new NotFoundException('Không tìm thấy phiếu lương');
    if (user.role !== Role.HR_MANAGER && user.role !== Role.ADMIN && payroll.employee_id !== user.id) {
      throw new ForbiddenException('Không có quyền xem phiếu lương này');
    }
    return payroll;
  }
}
