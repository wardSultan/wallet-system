import { Body, Controller, Get, HttpCode, HttpStatus, Param, Post } from '@nestjs/common';
import {
  ApiConflictResponse,
  ApiCreatedResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
} from '@nestjs/swagger';
import { WalletView } from '@app/shared';
import { WalletRpcClient } from '../common/wallet-rpc.client';
import { ErrorResponseDto } from '../common/dto/error-response.dto';
import { CreateWalletDto } from './dto/create-wallet.dto';
import { WalletResponseDto } from './dto/wallet-response.dto';

@ApiTags('Wallet')
@Controller('wallet')
export class WalletController {
  constructor(private readonly walletRpc: WalletRpcClient) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({
    summary: 'Create a wallet',
    description: 'Creates a wallet for a user with an initial balance of 0.00.',
  })
  @ApiCreatedResponse({ description: 'Wallet created.', type: WalletResponseDto })
  @ApiConflictResponse({
    description: 'A wallet already exists for this user.',
    type: ErrorResponseDto,
  })
  createWallet(@Body() dto: CreateWalletDto): Promise<WalletView> {
    return this.walletRpc.createWallet({ userId: dto.userId });
  }

  @Get(':userId')
  @ApiOperation({
    summary: 'Get wallet balance',
    description: 'Returns the current balance for the user’s wallet.',
  })
  @ApiParam({ name: 'userId', example: 'alice', description: 'Owning user id.' })
  @ApiOkResponse({ description: 'Current wallet state.', type: WalletResponseDto })
  @ApiNotFoundResponse({ description: 'No wallet for this user.', type: ErrorResponseDto })
  getWallet(@Param('userId') userId: string): Promise<WalletView> {
    return this.walletRpc.getWallet({ userId });
  }
}
