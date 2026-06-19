import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { BullModule } from '@nestjs/bullmq';
import { LoggerModule } from 'nestjs-pino';
import { buildBullRootOptions, buildLoggerOptions } from '@app/shared';
import { CommonModule } from './common/common.module';
import { WalletModule } from './wallet/wallet.module';
import { TransferModule } from './transfer/transfer.module';
import { TransactionModule } from './transaction/transaction.module';
import { HealthController } from './health/health.controller';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    LoggerModule.forRoot(buildLoggerOptions('api-gateway')),
    BullModule.forRoot(buildBullRootOptions()),
    CommonModule,
    WalletModule,
    TransferModule,
    TransactionModule,
  ],
  controllers: [HealthController],
})
export class AppModule {}
