import { Controller, Post, Body, BadRequestException } from '@nestjs/common';
import { UsersService } from '../users/users.service';
import { AuthService } from './auth.service';
import * as bcrypt from 'bcrypt';

@Controller('auth')
export class AuthController {
  constructor(private users: UsersService, private auth: AuthService) {}

  @Post('signup')
  async signup(@Body() body: { name: string; email: string; password: string }) {
    const existing = await this.users.findByEmail(body.email);
    if (existing) throw new BadRequestException('Email in use');
    const hash = await bcrypt.hash(body.password, 10);
    const user = await this.users.create({ name: body.name, email: body.email, passwordHash: hash });
    return { id: user.id, email: user.email };
  }

  @Post('login')
  async login(@Body() body: { email: string; password: string }) {
    const user = await this.auth.validateUser(body.email, body.password);
    if (!user) throw new BadRequestException('Invalid credentials');
    return this.auth.login(user);
  }
}
