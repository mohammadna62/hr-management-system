import { Injectable } from '@nestjs/common';
import { CleanupJob } from './jobs/cleanup.job.js';
import { Cron, CronExpression } from '@nestjs/schedule';

@Injectable()
export class TasksService {
  constructor(private readonly cleanup: CleanupJob) {}

  @Cron(CronExpression.EVERY_DAY_AT_10AM)
 async cleanData() {
   await this.cleanup.cleanData();
  }
}
