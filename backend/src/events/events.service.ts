import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Event, EventStatus } from './event.entity';
import { UsersService } from '../users/users.service';

@Injectable()
export class EventsService {
  constructor(@InjectRepository(Event) private repo: Repository<Event>, private users: UsersService) {}

  async create(ownerId: string, data: Partial<Event>) {
    const owner = await this.users.findById(ownerId);
    if (!owner) throw new NotFoundException('Owner not found');
    const ev = this.repo.create({...data, owner});
    return this.repo.save(ev);
  }
  findByOwner(ownerId: string) {
    return this.repo.find({ where: { owner: { id: ownerId } } });
  }
  findById(id: string) {
    return this.repo.findOne({ where: { id } });
  }
  update(id: string, patch: Partial<Event>) {
    return this.repo.update(id, patch);
  }
  delete(id: string) {
    return this.repo.delete(id);
  }
  findSwappableExcluding(userId: string) {
    return this.repo.createQueryBuilder('event')
      .where('event.status = :status', { status: EventStatus.SWAPPABLE })
      .andWhere('event.ownerId != :userId', { userId })
      .leftJoinAndSelect('event.owner', 'owner')
      .getMany();
  }
}
