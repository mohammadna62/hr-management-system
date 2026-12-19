import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { RefreshToken } from '../../../modules/auth/entities/refresh-token.entity.js';
import { Repository } from 'typeorm';

@Injectable()
export class CleanupJob {
  constructor(
    @InjectRepository(RefreshToken)
    private readonly rtRepository: Repository<RefreshToken>,
  ) {}
  async cleanData() {
    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() - 30);

    await this.rtRepository
      .createQueryBuilder()
      .delete()
      .where('revokedAt IS NOT NULL AND revokedAt < :cutoff', {
        cutoff,
      })
      .execute();
  }
}
