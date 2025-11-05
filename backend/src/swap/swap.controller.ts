import { Controller, Get, Post, Body, UseGuards, Req, Param } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { SwapService } from './swap.service';

@Controller('api')
export class SwapController {
  constructor(private swap: SwapService) {}

  @UseGuards(JwtAuthGuard)
  @Get('swappable-slots')
  async market(@Req() req) {
    return this.swap.getMarket(req.user.userId);
  }

  @UseGuards(JwtAuthGuard)
  @Post('swap-request')
  async create(@Req() req, @Body() body: { mySlotId: string; theirSlotId: string }) {
    return this.swap.createRequest(req.user.userId, body.mySlotId, body.theirSlotId);
  }

  @UseGuards(JwtAuthGuard)
  @Get('requests')
  async list(@Req() req) {
    return this.swap.listRequests(req.user.userId);
  }

  @UseGuards(JwtAuthGuard)
  @Post('swap-response/:id')
  async respond(@Req() req, @Param('id') id: string, @Body() body: { accept: boolean }) {
    return this.swap.respondTo(id, req.user.userId, body.accept);
  }
}
