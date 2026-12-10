import { Body, Controller, Get, Param, ParseIntPipe, Patch, Post } from '@nestjs/common';
import { ApiBearerAuth, ApiProperty, ApiPropertyOptional, ApiTags, PartialType } from '@nestjs/swagger';
import { IsNotEmpty, IsOptional, IsString, Matches, MaxLength } from 'class-validator';
import { Role } from '../auth/role.enum.js';
import { Roles } from '../auth/roles.decorator.js';
import { DepartmentsService } from './departments.service.js';
class CreateDepartmentDto {
 @ApiProperty({description:'Tên phòng ban',example:'Engineering'}) @IsString() @IsNotEmpty() @MaxLength(100) name: string;
 @ApiProperty({description:'Địa điểm',example:'Hà Nội'}) @IsString() @IsNotEmpty() @MaxLength(150) location: string;
 @ApiPropertyOptional({description:'Ngân sách',example:'1000000.00'}) @IsOptional() @IsString() @Matches(/^\d{1,10}(\.\d{1,2})?$/) budget?: string;
}
class UpdateDepartmentDto extends PartialType(CreateDepartmentDto) {}
@ApiTags('Departments') @ApiBearerAuth() @Roles(Role.ADMIN) @Controller('departments')
export class DepartmentsController {
 constructor(private readonly service: DepartmentsService) {}
 @Get() findAll() { return this.service.findAll(); }
 @Post() create(@Body() dto: CreateDepartmentDto) { return this.service.create(dto); }
 @Patch(':id') update(@Param('id', ParseIntPipe) id:number,@Body() dto: UpdateDepartmentDto) { return this.service.update(id,dto); }
}
