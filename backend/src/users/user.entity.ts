import { Entity, PrimaryGeneratedColumn, Column, OneToMany } from 'typeorm';
import { Event } from '../events/event.entity';
import { SwapRequest } from '../swap/swap.entity';

@Entity()
export class User {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  name: string;

  @Column({ unique: true })
  email: string;

  @Column()
  passwordHash: string;

  @OneToMany(() => Event, (e) => e.owner)
  events: Event[];

  @OneToMany(() => SwapRequest, (r) => r.requester)
  outgoingRequests: SwapRequest[];

  @OneToMany(() => SwapRequest, (r) => r.requestee)
  incomingRequests: SwapRequest[];
}
