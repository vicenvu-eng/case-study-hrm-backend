import { 
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { QueryFailedError, Repository } from 'typeorm';

import { EmployeeQueryDto } from './dto/employee-query.dto.js';
import { Employee } from './employee.entity.js';
import * as bcrypt from 'bcrypt';

import { CreateEmployeeDto } from './dto/create-employee.dto.js';
import { UpdateEmployeeDto } from './dto/update-employee.dto.js';

@Injectable()
export class EmployeesService {
  constructor(
    @InjectRepository(Employee)
    private readonly employeesRepository: Repository<Employee>,
  ) {}

  async findAll(query: EmployeeQueryDto) {
    const { page = 1, limit = 10, name, department } = query;
    const builder = this.employeesRepository
      .createQueryBuilder('employee')
      .leftJoinAndSelect('employee.department', 'department')
      .leftJoinAndSelect('employee.jobTitle', 'jobTitle');

    if (name) {
      builder.andWhere(
        `CONCAT(employee.firstName, ' ', employee.lastName) ILIKE :name`,
        { name: `%${name}%` },
      );
    }
    if (department) {
      builder.andWhere('department.name ILIKE :department', {
        department: `%${department}%`,
      });
    }

    const [employees, total] = await builder
      .orderBy('employee.id', 'ASC')
      .skip((page - 1) * limit)
      .take(limit)
      .getManyAndCount();
    return { page, limit, total, data: employees };
  }

  async create(dto: CreateEmployeeDto, actorId: number) {
    const passwordHash = await bcrypt.hash(dto.password, 10);

    const employee = this.employeesRepository.create({
      firstName: dto.firstName,
      lastName: dto.lastName,
      email: dto.email,
      password: passwordHash,
      role: 'USER',
      department: dto.departmentId ? { id: dto.departmentId } : null,
      jobTitle: dto.jobTitleId ? { id: dto.jobTitleId } : null,
      manager: dto.managerId ? { id: dto.managerId } : null,
    });

    try {
      const saved = await this.saveWithActor(employee, actorId);

      return {
        id: saved.id,
        firstName: saved.firstName,
        lastName: saved.lastName,
        email: saved.email,
        role: saved.role,
        status: saved.status,
      };
    } catch (error: unknown) {
      this.handleDatabaseError(error);
    }
  }

  async update(id: number, dto: UpdateEmployeeDto, actorId: number) {
    const employee = await this.employeesRepository.findOneBy({ id });

    if (!employee) {
      throw new NotFoundException('Không tìm thấy nhân viên');
    }

    if (Object.keys(dto).length === 0) {
      throw new BadRequestException('Cần cung cấp thông tin cập nhật');
    }

    if (dto.firstName !== undefined) {
      employee.firstName = dto.firstName;
    }

    if (dto.lastName !== undefined) {
      employee.lastName = dto.lastName;
    }

    if (dto.email !== undefined) {
      employee.email = dto.email;
    }

    if (dto.departmentId !== undefined) employee.department = { id: dto.departmentId } as Employee['department'];
    if (dto.jobTitleId !== undefined) employee.jobTitle = { id: dto.jobTitleId } as Employee['jobTitle'];
    if (dto.managerId !== undefined) {
      if (dto.managerId === id) throw new BadRequestException('Nhân viên không thể tự quản lý chính mình');
      employee.manager = { id: dto.managerId } as Employee['manager'];
    }

    if (dto.password !== undefined) {
      employee.password = await bcrypt.hash(dto.password, 10);
    }

    try {
      const saved = await this.saveWithActor(employee, actorId);

      return {
        id: saved.id,
        firstName: saved.firstName,
        lastName: saved.lastName,
        email: saved.email,
        role: saved.role,
        status: saved.status,
      };
    } catch (error: unknown) {
      this.handleDatabaseError(error);
    }
  }

  async terminate(id: number, actorId: number) {
    const employee = await this.employeesRepository.findOneBy({ id });

    if (!employee) {
      throw new NotFoundException('Không tìm thấy nhân viên');
    }

    employee.status = 'TERMINATED';
    await this.saveWithActor(employee, actorId);

    return {
      id: employee.id,
      email: employee.email,
      status: employee.status,
      message: 'Đã ngừng hoạt động nhân viên',
    };
  }

  async updateBaseSalary(id: number, baseSalary: string, actorId: number) {
    const employee = await this.employeesRepository.findOneBy({ id });
    if (!employee) throw new NotFoundException('Không tìm thấy nhân viên');
    employee.baseSalary = baseSalary;
    const saved = await this.saveWithActor(employee, actorId);
    return { id: saved.id, baseSalary: saved.baseSalary };
  }

  private async saveWithActor(employee: Employee, actorId: number): Promise<Employee> {
    return this.employeesRepository.manager.transaction(async (manager) => {
      await manager.query("SELECT set_config('app.current_user_id', $1, true)", [String(actorId)]);
      return manager.save(Employee, employee);
    });
  }

  private handleDatabaseError(error: unknown): never {
    if (
      error instanceof QueryFailedError &&
      (error.driverError as { code?: string }).code === '23505'
    ) {
      throw new ConflictException('Email đã được đăng ký');
    }

    if (error instanceof QueryFailedError && (error.driverError as { code?: string }).code === '23503') {
      throw new BadRequestException('Phòng ban, chức danh hoặc quản lý không tồn tại');
    }
    throw error;
  }
}
