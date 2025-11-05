import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SwapRequest } from './swap.entity';
import { SwapService } from './swap.service';
import { SwapController } from './swap.controller';
import { Event } from '../events/event.entity';
import { User } from '../users/user.entity';
import { EventsModule } from '../events/events.module';
import { UsersModule } from '../users/users.module';

@Module({
  imports: [TypeOrmModule.forFeature([SwapRequest, Event, User]), EventsModule, UsersModule],
  providers: [SwapService],
  controllers: [SwapController],
})
export class SwapModule {}
