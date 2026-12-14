import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { CurrentUser } from '@nestjs/authentication';
import { idSchema } from '../common/id.schema.js';
import {
  type CreateAccountInput,
  createAccountSchema,
  type ListAccountsQuery,
  listAccountsQuerySchema,
  type UpdateAccountInput,
  updateAccountSchema,
} from './accounts.schemas.js';
import { AccountsService } from './accounts.service.js';

// Bank accounts of the signed-in user. Every route requires a session (the
// global guard), and the user's id always comes from it, never from the
// request.
@Controller('accounts')
export class AccountsController {
  constructor(private readonly accounts: AccountsService) {}

  @Get()
  list(
    @CurrentUser('id') userId: string,
    @Query({ schema: listAccountsQuerySchema }) query: ListAccountsQuery,
  ) {
    return this.accounts.list(userId, query);
  }

  @Post()
  create(
    @CurrentUser('id') userId: string,
    @Body({ schema: createAccountSchema }) input: CreateAccountInput,
  ) {
    return this.accounts.create(userId, input);
  }

  @Get(':id')
  get(
    @CurrentUser('id') userId: string,
    @Param('id', { schema: idSchema }) id: string,
  ) {
    return this.accounts.get(userId, id);
  }

  @Patch(':id')
  update(
    @CurrentUser('id') userId: string,
    @Param('id', { schema: idSchema }) id: string,
    @Body({ schema: updateAccountSchema }) input: UpdateAccountInput,
  ) {
    return this.accounts.update(userId, id, input);
  }

  @Post(':id/archive')
  @HttpCode(HttpStatus.OK)
  archive(
    @CurrentUser('id') userId: string,
    @Param('id', { schema: idSchema }) id: string,
  ) {
    return this.accounts.archive(userId, id);
  }

  @Post(':id/unarchive')
  @HttpCode(HttpStatus.OK)
  unarchive(
    @CurrentUser('id') userId: string,
    @Param('id', { schema: idSchema }) id: string,
  ) {
    return this.accounts.unarchive(userId, id);
  }

  // Only for an account without transactions; otherwise 409 (archive it).
  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(
    @CurrentUser('id') userId: string,
    @Param('id', { schema: idSchema }) id: string,
  ) {
    await this.accounts.remove(userId, id);
  }
}
