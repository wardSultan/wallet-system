import { Inject, Injectable } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { firstValueFrom } from 'rxjs';
import {
  MarkTransferFailedPayload,
  ProcessTransferPayload,
  ProcessTransferResult,
  WALLET_MESSAGE_PATTERNS,
} from '@app/shared';
import { WALLET_SERVICE_CLIENT } from './tokens';


@Injectable()
export class WalletProcessClient {
  constructor(
    @Inject(WALLET_SERVICE_CLIENT) private readonly client: ClientProxy,
  ) {}

  processTransfer(
    payload: ProcessTransferPayload,
  ): Promise<ProcessTransferResult> {
    return firstValueFrom(
      this.client.send<ProcessTransferResult, ProcessTransferPayload>(
        WALLET_MESSAGE_PATTERNS.PROCESS_TRANSFER,
        payload,
      ),
    );
  }

  markFailed(payload: MarkTransferFailedPayload): Promise<void> {
    return firstValueFrom(
      this.client.send<void, MarkTransferFailedPayload>(
        WALLET_MESSAGE_PATTERNS.MARK_TRANSFER_FAILED,
        payload,
      ),
    );
  }
}
