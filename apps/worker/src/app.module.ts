import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { BullModule } from '@nestjs/bullmq';
import { LoggerModule } from 'nestjs-pino';
import { buildBullRootOptions, buildLoggerOptions } from '@app/shared';
import { TransferModule } from './transfer/transfer.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    LoggerModule.forRoot(buildLoggerOptions('worker')),
    BullModule.forRoot(buildBullRootOptions()),
    TransferModule,
  ],
})
export class AppModule {}
