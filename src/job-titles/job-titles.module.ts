import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { JobTitle } from './job-title.entity.js';

@Module({
    imports: [TypeOrmModule.forFeature([JobTitle])],
})
export class JobTitlesModule {}
