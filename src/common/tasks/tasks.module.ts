import { Module } from '@nestjs/common';
import { TasksService } from './tasks.service.js';
import { TypeOrmModule } from '@nestjs/typeorm';
import { RefreshToken } from '../../modules/auth/entities/refresh-token.entity.js';
import { CleanupJob } from './jobs/cleanup.job.js';

@Module({
  imports:[TypeOrmModule.forFeature([RefreshToken])],
  providers: [TasksService,CleanupJob],
})
export class TasksModule {}
