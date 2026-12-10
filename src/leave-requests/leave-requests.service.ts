import { BadRequestException, ConflictException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { CreateLeaveRequestDto } from './dto/create-leave-request.dto.js';

interface LeaveRow { id: number; employee_id: number | null; status: string | null }

@Injectable()
export class LeaveRequestsService {
  constructor(private readonly dataSource: DataSource) {}

  async create(employeeId: number, dto: CreateLeaveRequestDto) {
    if (dto.endDate < dto.startDate) {
      throw new BadRequestException('Ngày kết thúc không được trước ngày bắt đầu');
    }
    const rows = await this.dataSource.query(
      `INSERT INTO leave_requests (employee_id, start_date, end_date, type, reason, status)
       VALUES ($1, $2, $3, $4, $5, 'PENDING') RETURNING *, start_date::text AS start_date, end_date::text AS end_date`,
      [employeeId, dto.startDate, dto.endDate, dto.type, dto.reason ?? null],
    );
    return rows[0];
  }

  async approveManager(id: number, managerId: number, isAdmin = false) {
    return this.dataSource.transaction(async (manager) => {
      const rows: LeaveRow[] = await manager.query('SELECT id, employee_id, status FROM leave_requests WHERE id = $1 FOR UPDATE', [id]);
      const leave = rows[0];
      if (!leave) throw new NotFoundException('Không tìm thấy đơn nghỉ phép');
      const employees: { manager_id: number | null }[] = await manager.query('SELECT manager_id FROM employees WHERE id = $1', [leave.employee_id]);
      if (!isAdmin && (!employees[0] || leave.employee_id === managerId || employees[0].manager_id !== managerId)) {
        throw new ForbiddenException('Chỉ quản lý trực tiếp được duyệt đơn');
      }
      if (leave.status !== 'PENDING') throw new ConflictException('Đơn không ở trạng thái chờ quản lý duyệt');
      const [updated] = await manager.query(`UPDATE leave_requests SET status = 'APPROVED_BY_MANAGER', approved_by_manager_id = $1 WHERE id = $2 RETURNING *, start_date::text AS start_date, end_date::text AS end_date`, [managerId, id]);
      return updated[0];
    });
  }

  async approveHr(id: number, hrId: number) {
    return this.dataSource.transaction(async (manager) => {
      const rows: LeaveRow[] = await manager.query('SELECT id, employee_id, status FROM leave_requests WHERE id = $1 FOR UPDATE', [id]);
      const leave = rows[0];
      if (!leave) throw new NotFoundException('Không tìm thấy đơn nghỉ phép');
      if (leave.status !== 'APPROVED_BY_MANAGER') throw new ConflictException('Đơn cần được quản lý trực tiếp duyệt trước');
      const [updated] = await manager.query(`UPDATE leave_requests SET status = 'APPROVED_BY_HR', approved_by_hr_id = $1 WHERE id = $2 RETURNING *, start_date::text AS start_date, end_date::text AS end_date`, [hrId, id]);
      return updated[0];
    });
  }
}
