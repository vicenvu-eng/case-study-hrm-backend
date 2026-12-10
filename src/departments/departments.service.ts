import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { QueryFailedError, Repository } from 'typeorm';
import { Department } from './department.entity.js';
type DepartmentInput = { name?:string; location?:string; budget?:string };
@Injectable()
export class DepartmentsService {
 constructor(@InjectRepository(Department) private readonly repo:Repository<Department>) {}
 findAll() { return this.repo.find({order:{id:'ASC'}}); }
 async create(dto:DepartmentInput) { try { return await this.repo.save(this.repo.create(dto)); } catch(e) { this.fail(e); } }
 async update(id:number,dto:DepartmentInput) {
  const item=await this.repo.findOneBy({id}); if(!item) throw new NotFoundException('Không tìm thấy phòng ban');
  if(!Object.keys(dto).length) throw new BadRequestException('Cần cung cấp thông tin cập nhật');
  Object.assign(item,dto); try { return await this.repo.save(item); } catch(e) { this.fail(e); }
 }
 private fail(e:unknown):never { if(e instanceof QueryFailedError && (e.driverError as {code?:string}).code==='23505') throw new ConflictException('Tên phòng ban đã tồn tại'); throw e; }
}
