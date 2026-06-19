import { Module } from '@nestjs/common';
import { TransferController } from './transfer.controller';
import { TransferExecutionService } from './transfer-execution.service';


@Module({
  controllers: [TransferController],
  providers: [TransferExecutionService],
})
export class TransferModule {}
