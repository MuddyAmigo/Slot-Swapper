import 'reflect-metadata';
import { DataSource } from 'typeorm';
import * as dotenv from 'dotenv';
dotenv.config();
import { User } from './users/user.entity';
import { Event, EventStatus } from './events/event.entity';

const AppDataSource = new DataSource({
  type: 'postgres',
  host: process.env.DATABASE_HOST || 'localhost',
  port: parseInt(process.env.DATABASE_PORT || '5432'),
  username: process.env.DATABASE_USERNAME || 'postgres',
  password: process.env.DATABASE_PASSWORD || 'postgres',
  database: process.env.DATABASE_NAME || 'slotswapper_db',
  entities: [User, Event],
  synchronize: true,
});

async function seed() {
  await AppDataSource.initialize();
  const userRepo = AppDataSource.getRepository(User);
  const eventRepo = AppDataSource.getRepository(Event);
  await eventRepo.delete({}); await userRepo.delete({});
  const u1 = userRepo.create({ name: 'Alice', email: 'alice@example.com', passwordHash: '$2b$10$saltsaltsaltsaltSALTSALTSALTsalt' });
  const u2 = userRepo.create({ name: 'Bob', email: 'bob@example.com', passwordHash: '$2b$10$saltsaltsaltsaltSALTSALTSALTsalt' });
  await userRepo.save([u1,u2]);

  const e1 = eventRepo.create({ title: 'Team Meeting', startTime: new Date('2025-11-11T10:00:00Z'), endTime: new Date('2025-11-11T11:00:00Z'), status: EventStatus.SWAPPABLE, owner: u1 });
  const e2 = eventRepo.create({ title: 'Focus Block', startTime: new Date('2025-11-12T14:00:00Z'), endTime: new Date('2025-11-12T15:00:00Z'), status: EventStatus.SWAPPABLE, owner: u2 });
  const e3 = eventRepo.create({ title: '1:1', startTime: new Date('2025-11-13T09:00:00Z'), endTime: new Date('2025-11-13T09:30:00Z'), status: EventStatus.BUSY, owner: u1 });
  await eventRepo.save([e1,e2,e3]);
  console.log('Seeded users and events.');
  await AppDataSource.destroy();
}
seed().catch(err=>{ console.error(err); process.exit(1); });
