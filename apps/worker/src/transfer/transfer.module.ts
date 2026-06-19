import { Module } from '@nestjs/common';
import { BullModule } from '@nestjs/bullmq';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { getWalletServiceConfig, TRANSFER_QUEUE_NAME } from '@app/shared';
import { WALLET_SERVICE_CLIENT } from '../common/tokens';
import { WalletProcessClient } from '../common/wallet-process.client';
import { TransferProcessor } from './transfer.processor';

@Module({
  imports: [
    BullModule.registerQueue({ name: TRANSFER_QUEUE_NAME }),
    ClientsModule.registerAsync([
      {
        name: WALLET_SERVICE_CLIENT,
        useFactory: () => {
          const { host, port } = getWalletServiceConfig();
          return { transport: Transport.TCP, options: { host, port } };
        },
      },
    ]),
  ],
  providers: [WalletProcessClient, TransferProcessor],
})
export class TransferModule {}
