import { Controller } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import {
  CreateWalletPayload,
  GetWalletPayload,
  WALLET_MESSAGE_PATTERNS,
  WalletView,
} from '@app/shared';
import { WalletService } from './wallet.service';


@Controller()
export class WalletController {
  constructor(private readonly walletService: WalletService) {}

  @MessagePattern(WALLET_MESSAGE_PATTERNS.CREATE_WALLET)
  createWallet(@Payload() payload: CreateWalletPayload): Promise<WalletView> {
    return this.walletService.createWallet(payload);
  }

  @MessagePattern(WALLET_MESSAGE_PATTERNS.GET_WALLET)
  getWallet(@Payload() payload: GetWalletPayload): Promise<WalletView> {
    return this.walletService.getWallet(payload);
  }
}
