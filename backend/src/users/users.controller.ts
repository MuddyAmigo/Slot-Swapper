import { Controller, Get, UseGuards, Req } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { UsersService } from './users.service';

@Controller('users')
export class UsersController {
  constructor(private users: UsersService) {}
  @UseGuards(JwtAuthGuard)
  @Get('me')
  async me(@Req() req) {
    return this.users.findById(req.user.userId);
  }
}
