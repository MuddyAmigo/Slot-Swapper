import { Injectable, NotFoundException, BadRequestException, ForbiddenException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { SwapRequest, SwapStatus } from './swap.entity';
import { EventsService } from '../events/events.service';
import { Event, EventStatus } from '../events/event.entity';
import { UsersService } from '../users/users.service';

@Injectable()
export class SwapService {
  constructor(
    @InjectRepository(SwapRequest) private repo: Repository<SwapRequest>,
    private events: EventsService,
    private users: UsersService,
    private dataSource: DataSource,
  ) {}

  async getMarket(userId: string) {
    // return swappable slots excluding user's own
    return this.events.findSwappableExcluding(userId);
  }

  async createRequest(requesterId: string, mySlotId: string, theirSlotId: string) {
    const myEvent = await this.events.findById(mySlotId);
    const theirEvent = await this.events.findById(theirSlotId);
    if (!myEvent || !theirEvent) throw new NotFoundException('Event not found');
    if (myEvent.owner.id !== requesterId) throw new ForbiddenException('You do not own the offered event');
    if (myEvent.status !== EventStatus.SWAPPABLE || theirEvent.status !== EventStatus.SWAPPABLE) throw new BadRequestException('Events must be swappable');

    // create request and mark events as pending
    const requestee = theirEvent.owner;
    const requester = myEvent.owner;
    const req = this.repo.create({ requester, requestee, requesterEvent: myEvent, requesteeEvent: theirEvent, status: SwapStatus.PENDING });
    await this.repo.save(req);
    await this.events.update(myEvent.id, { status: EventStatus.SWAP_PENDING });
    await this.events.update(theirEvent.id, { status: EventStatus.SWAP_PENDING });
    return req;
  }

  async listRequests(userId: string) {
    const incoming = await this.repo.find({ where: { requestee: { id: userId } } });
    const outgoing = await this.repo.find({ where: { requester: { id: userId } } });
    return { incoming, outgoing };
  }

  async respondTo(requestId: string, userId: string, accept: boolean) {
    const swap = await this.repo.findOne({ where: { id: requestId } });
    if (!swap) throw new NotFoundException('Swap not found');
    if (swap.requestee.id !== userId) throw new ForbiddenException('Not authorized');
    if (swap.status !== SwapStatus.PENDING) throw new BadRequestException('Already handled');

    if (!accept) {
      swap.status = SwapStatus.REJECTED;
      await this.repo.save(swap);
      await this.events.update(swap.requesterEvent.id, { status: EventStatus.SWAPPABLE });
      await this.events.update(swap.requesteeEvent.id, { status: EventStatus.SWAPPABLE });
      return swap;
    }

    // Accept: perform atomic swap of owners and set statuses to BUSY
    await this.dataSource.transaction(async (manager) => {
      const reqEvent = await manager.findOne(Event, { where: { id: swap.requesterEvent.id }, relations: ['owner'] });
      const tgtEvent = await manager.findOne(Event, { where: { id: swap.requesteeEvent.id }, relations: ['owner'] });
      if (!reqEvent || !tgtEvent) throw new NotFoundException('Event missing during transaction');
      const reqOwner = reqEvent.owner;
      const tgtOwner = tgtEvent.owner;
      reqEvent.owner = tgtOwner;
      tgtEvent.owner = reqOwner;
      reqEvent.status = EventStatus.BUSY;
      tgtEvent.status = EventStatus.BUSY;
      await manager.save(reqEvent);
      await manager.save(tgtEvent);
      swap.status = SwapStatus.ACCEPTED;
      await manager.save(swap);
    });
    return this.repo.findOne({ where: { id: requestId } });
  }
}
