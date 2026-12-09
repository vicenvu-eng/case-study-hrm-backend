import {
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import * as bcrypt from 'bcrypt';
import { createHash, randomBytes } from 'node:crypto';
import {
  DataSource,
  QueryFailedError,
  Repository,
} from 'typeorm';
import type { EntityManager } from 'typeorm';

import { Employee } from '../employees/employee.entity.js';
import { RegisterDto } from './dto/register.dto.js';

interface AuthUser {
  id: number;
  email: string;
  role: string;
}

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(Employee)
    private readonly employeesRepository: Repository<Employee>,
    private readonly jwtService: JwtService,
    private readonly dataSource: DataSource,
  ) {}

  async register(dto: RegisterDto) {
    const passwordHash = await bcrypt.hash(dto.password, 10);

    const employee = this.employeesRepository.create({
      firstName: dto.firstName,
      lastName: dto.lastName,
      email: dto.email,
      password: passwordHash,
      role: 'USER',
    });

    try {
      const savedEmployee = await this.employeesRepository.save(employee);

      return {
        id: savedEmployee.id,
        firstName: savedEmployee.firstName,
        lastName: savedEmployee.lastName,
        email: savedEmployee.email,
        role: savedEmployee.role,
      };
    } catch (error: unknown) {
      if (
        error instanceof QueryFailedError &&
        (error.driverError as { code?: string }).code === '23505'
      ) {
        throw new ConflictException('Email đã được đăng ký');
      }

      throw error;
    }
  }

  async validateUser(email: string, password: string) {
    const employee = await this.employeesRepository
      .createQueryBuilder('employee')
      .addSelect('employee.password')
      .where('employee.email = :email', { email })
      .getOne();

    if (!employee || employee.status !== 'ACTIVE') {
      throw new UnauthorizedException('Email hoặc mật khẩu không đúng');
    }

    const isMatch = await bcrypt.compare(password, employee.password);

    if (!isMatch) {
      throw new UnauthorizedException('Email hoặc mật khẩu không đúng');
    }

    return {
      id: employee.id,
      email: employee.email,
      role: employee.role,
    };
  }

  async login(user: AuthUser) {
    return this.dataSource.transaction(async (manager) => {
      return this.createTokenPair(user, manager);
    });
  }

  async refresh(refreshToken: string) {
    const tokenHash = this.hashToken(refreshToken);

    return this.dataSource.transaction(async (manager) => {
      // Xóa token cũ và lấy ID nhân viên trong cùng transaction.
      // Chỉ một request có thể sử dụng token này thành công.
      const [rows]: [{ employee_id: number }[], number] = await manager.query(
        `
          DELETE FROM refresh_tokens
          WHERE token_hash = $1 AND expires_at > NOW()
          RETURNING employee_id
        `,
        [tokenHash],
      );

      if (rows.length === 0) {
        throw new UnauthorizedException(
          'Refresh token không hợp lệ hoặc đã hết hạn',
        );
      }

      const employee = await manager.findOne(Employee, {
        where: { id: rows[0].employee_id },
      });

      if (!employee || employee.status !== 'ACTIVE') {
        throw new UnauthorizedException('Tài khoản không hoạt động');
      }

      return this.createTokenPair(
        {
          id: employee.id,
          email: employee.email,
          role: employee.role,
        },
        manager,
      );
    });
  }

  private async createTokenPair(user: AuthUser, manager: EntityManager) {
    const refreshToken = randomBytes(32).toString('hex');
    const tokenHash = this.hashToken(refreshToken);

    await manager.query(
      `
        INSERT INTO refresh_tokens (employee_id, token_hash, expires_at)
        VALUES ($1, $2, NOW() + INTERVAL '7 days')
      `,
      [user.id, tokenHash],
    );

    const accessToken = this.jwtService.sign({
      sub: user.id,
      email: user.email,
      role: user.role,
    });

    return {
      access_token: accessToken,
      refresh_token: refreshToken,
    };
  }

  private hashToken(token: string): string {
    return createHash('sha256').update(token).digest('hex');
  }
}