import { Injectable, Logger } from '@nestjs/common';
import { QueryFailedError } from 'typeorm';
import {
  CreateWalletPayload,
  FailureReason,
  GetWalletPayload,
  RpcErrors,
  WalletView,
} from '@app/shared';
import { WalletRepository } from './wallet.repository';


const ER_DUP_ENTRY = 'ER_DUP_ENTRY';

@Injectable()
export class WalletService {
  private readonly logger = new Logger(WalletService.name);

  constructor(private readonly walletRepository: WalletRepository) {}

  async createWallet({ userId }: CreateWalletPayload): Promise<WalletView> {
    try {
      const wallet = await this.walletRepository.create(userId);
      this.logger.log(`Created wallet for user ${userId}`);
      return this.toView(wallet);
    } catch (error) {
      if (this.isDuplicateKey(error)) {
        
        throw RpcErrors.conflict(
          'WALLET_ALREADY_EXISTS',
          `A wallet already exists for user ${userId}`,
        );
      }
      throw error;
    }
  }

  async getWallet({ userId }: GetWalletPayload): Promise<WalletView> {
    const wallet = await this.walletRepository.findByUserId(userId);
    if (!wallet) {
      throw RpcErrors.notFound(
        FailureReason.WALLET_NOT_FOUND,
        `No wallet found for user ${userId}`,
      );
    }
    return this.toView(wallet);
  }

  private toView(wallet: { userId: string; balance: string }): WalletView {
    return { userId: wallet.userId, balance: wallet.balance };
  }

  private isDuplicateKey(error: unknown): boolean {
    return (
      error instanceof QueryFailedError &&
      (error as QueryFailedError & { code?: string }).code === ER_DUP_ENTRY
    );
  }
}
