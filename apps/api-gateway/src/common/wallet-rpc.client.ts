import { Inject, Injectable } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { firstValueFrom } from 'rxjs';
import {
  CreateTransactionPayload,
  CreateWalletPayload,
  GetTransactionPayload,
  GetWalletPayload,
  rpcToHttpException,
  TransactionView,
  WALLET_MESSAGE_PATTERNS,
  WalletView,
} from '@app/shared';
import { WALLET_SERVICE_CLIENT } from './tokens';


@Injectable()
export class WalletRpcClient {
  constructor(
    @Inject(WALLET_SERVICE_CLIENT) private readonly client: ClientProxy,
  ) {}

  createWallet(payload: CreateWalletPayload): Promise<WalletView> {
    return this.send(WALLET_MESSAGE_PATTERNS.CREATE_WALLET, payload);
  }

  getWallet(payload: GetWalletPayload): Promise<WalletView> {
    return this.send(WALLET_MESSAGE_PATTERNS.GET_WALLET, payload);
  }

  createTransaction(
    payload: CreateTransactionPayload,
  ): Promise<TransactionView> {
    return this.send(WALLET_MESSAGE_PATTERNS.CREATE_TRANSACTION, payload);
  }

  getTransaction(payload: GetTransactionPayload): Promise<TransactionView> {
    return this.send(WALLET_MESSAGE_PATTERNS.GET_TRANSACTION, payload);
  }

  private async send<TResult, TPayload>(
    pattern: string,
    payload: TPayload,
  ): Promise<TResult> {
    try {
      return await firstValueFrom(
        this.client.send<TResult, TPayload>(pattern, payload),
      );
    } catch (error) {
      throw rpcToHttpException(error);
    }
  }
}
