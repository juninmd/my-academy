import {
  ForbiddenException,
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
} from '@nestjs/common';
import { UsersService } from './users.service.js';
import { CreateUserDto } from './dto/create-user.dto.js';
import { UpdateUserDto } from './dto/update-user.dto.js';
import { FindUserDto } from './dto/find-user.dto.js';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { Role } from '@prisma/client';
import { User } from './entities/user.entity.js';
import { UserContact } from './entities/user-contact.entity.js';
import { AccessService } from '../access/access.service.js';
import { InvitesService } from '../invites/invites.service.js';
import { CurrentUserId } from '../access/current-user.decorator.js';

@ApiTags('Users')
@Controller('users')
export class UsersController {
  constructor(
    private readonly usersService: UsersService,
    private readonly accessService: AccessService,
    private readonly invitesService: InvitesService,
  ) {}

  @Post()
  @ApiOperation({ summary: 'Create a new user' })
  @ApiResponse({
    status: 201,
    description: 'The user has been successfully created.',
    type: User,
  })
  @ApiResponse({ status: 400, description: 'Bad Request.' })
  async create(
    @Body() createUserDto: CreateUserDto,
    @CurrentUserId() actor: string | undefined,
  ): Promise<User> {
    this.accessService.assertSelf(actor, createUserDto.id);
    // REGISTRATION_INVITE_ONLY=true: a new account needs a code an admin handed out.
    if (process.env.REGISTRATION_INVITE_ONLY === 'true') {
      if (!createUserDto.inviteCode) {
        throw new ForbiddenException('Registration needs an invite code');
      }
      await this.invitesService.redeem(
        createUserDto.inviteCode,
        createUserDto.id,
      );
    }
    return this.usersService.create(createUserDto);
  }

  @Get()
  @ApiOperation({ summary: 'Find a user by email (personal trainers only)' })
  @ApiResponse({
    status: 200,
    description: 'Contact data of the user with this email, or an empty list.',
    type: [UserContact],
  })
  @ApiResponse({ status: 403, description: 'Not a personal trainer.' })
  async findAll(
    @Query() query: FindUserDto,
    @CurrentUserId() actor: string | undefined,
  ): Promise<UserContact[]> {
    await this.accessService.assertRole(actor, Role.PERSONAL, Role.ADMIN);
    return this.usersService.findAll(query.email);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a user by id' })
  @ApiResponse({
    status: 200,
    description: 'Return the user.',
    type: User,
  })
  @ApiResponse({ status: 403, description: 'Not you nor your student.' })
  @ApiResponse({ status: 404, description: 'User not found.' })
  async findOne(
    @Param('id') id: string,
    @CurrentUserId() actor: string | undefined,
  ): Promise<User> {
    await this.accessService.assertCanActFor(actor, id);
    return this.usersService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update a user' })
  @ApiResponse({
    status: 200,
    description: 'The user has been successfully updated.',
    type: User,
  })
  @ApiResponse({ status: 404, description: 'User not found.' })
  update(
    @Param('id') id: string,
    @Body() updateUserDto: UpdateUserDto,
    @CurrentUserId() actor: string | undefined,
  ): Promise<User> {
    this.accessService.assertSelf(actor, id);
    return this.usersService.update(id, updateUserDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a user' })
  @ApiResponse({
    status: 200,
    description: 'The user has been successfully deleted.',
    type: User,
  })
  @ApiResponse({ status: 404, description: 'User not found.' })
  @ApiResponse({
    status: 409,
    description: 'Kept: the user has assessments, memberships or payments.',
  })
  remove(
    @Param('id') id: string,
    @CurrentUserId() actor: string | undefined,
  ): Promise<User> {
    this.accessService.assertSelf(actor, id);
    return this.usersService.remove(id);
  }
}
