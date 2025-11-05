import { Controller, Post, Body, UseGuards, Req, Get, Patch, Param, Delete } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { EventsService } from './events.service';
import { EventStatus } from './event.entity';

@Controller('events')
export class EventsController {
  constructor(private events: EventsService) {}

  @UseGuards(JwtAuthGuard)
  @Post()
  async create(@Req() req, @Body() body: { title: string; startTime: string; endTime: string }) {
    return this.events.create(req.user.userId, { title: body.title, startTime: new Date(body.startTime), endTime: new Date(body.endTime), status: EventStatus.BUSY });
  }

  @UseGuards(JwtAuthGuard)
  @Get()
  async myEvents(@Req() req) {
    return this.events.findByOwner(req.user.userId);
  }

  @UseGuards(JwtAuthGuard)
  @Patch(':id')
  async patch(@Req() req, @Param('id') id: string, @Body() body: any) {
    // basic patch
    return this.events.update(id, body);
  }

  @UseGuards(JwtAuthGuard)
  @Delete(':id')
  async remove(@Req() req, @Param('id') id: string) {
    return this.events.delete(id);
  }
}
