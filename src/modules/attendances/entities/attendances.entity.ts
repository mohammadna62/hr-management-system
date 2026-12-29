
import {
  Column,
  CreateDateColumn,
  Entity,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

import { User } from '../../auth/entities/user.entity.js';
import type { Relation } from 'typeorm';

@Entity('attendances')
export class Attendance {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => User, { eager: true })
  user: Relation<User>;

  @Column({ type: 'timestamp', nullable: true })
  checkInTime: Date | null;

  @Column({ type: 'date' })
  j_date: string;

  @Column({ type: 'timestamp', nullable: true })
  checkOutTime: Date | null;

  @Column({ type: 'varchar', length:250,nullable: true })
  notes: string | null;

  @ManyToOne(() => User, { nullable: true })
  createdBy: Relation<User> | null;

  @ManyToOne(() => User, { nullable: true })
  updatedBy: Relation<User> | null;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
