import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, CreateDateColumn } from 'typeorm';
import { User } from '../users/user.entity';
import { Event } from '../events/event.entity';

export enum SwapStatus {
  PENDING = 'PENDING',
  ACCEPTED = 'ACCEPTED',
  REJECTED = 'REJECTED',
}

@Entity()
export class SwapRequest {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => User, { eager: true })
  requester: User;

  @ManyToOne(() => User, { eager: true })
  requestee: User;

  @ManyToOne(() => Event, { eager: true })
  requesterEvent: Event;

  @ManyToOne(() => Event, { eager: true })
  requesteeEvent: Event;

  @Column({ type: 'text', default: SwapStatus.PENDING })
  status: SwapStatus;

  @CreateDateColumn()
  createdAt: Date;
}
