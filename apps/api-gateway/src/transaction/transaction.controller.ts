import { Controller, Get, Param } from '@nestjs/common';
import {
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
} from '@nestjs/swagger';
import { TransactionView } from '@app/shared';
import { WalletRpcClient } from '../common/wallet-rpc.client';
import { ErrorResponseDto } from '../common/dto/error-response.dto';
import { TransactionResponseDto } from './dto/transaction-response.dto';

@ApiTags('Transaction')
@Controller('transaction')
export class TransactionController {
  constructor(private readonly walletRpc: WalletRpcClient) {}

  @Get(':id')
  @ApiOperation({
    summary: 'Get transaction status',
    description:
      'Returns the current status of a transfer (`pending` | `completed` | `failed`) ' +
      'plus a `failureReason` code when it failed.',
  })
  @ApiParam({
    name: 'id',
    example: 'b3a1c2d4-5e6f-7a8b-9c0d-1e2f3a4b5c6d',
    description: 'Transaction id returned by POST /transfer.',
  })
  @ApiOkResponse({ description: 'Current transaction state.', type: TransactionResponseDto })
  @ApiNotFoundResponse({ description: 'No transaction with this id.', type: ErrorResponseDto })
  getTransaction(@Param('id') id: string): Promise<TransactionView> {
    return this.walletRpc.getTransaction({ transactionId: id });
  }
}
