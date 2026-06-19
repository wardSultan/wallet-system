import { Module } from '@nestjs/common';
import { BullModule } from '@nestjs/bullmq';
import { TRANSFER_QUEUE_NAME } from '@app/shared';
import { TransferController } from './transfer.controller';
import { TransferService } from './transfer.service';

@Module({
  imports: [BullModule.registerQueue({ name: TRANSFER_QUEUE_NAME })],
  controllers: [TransferController],
  providers: [TransferService],
})
export class TransferModule {}
