import { PickType } from '@nestjs/swagger';
import { User } from './user.entity.js';

/** What a personal trainer needs to find a student by email, and nothing else. */
export class UserContact extends PickType(User, [
  'id',
  'name',
  'email',
  'photoUrl',
] as const) {}
