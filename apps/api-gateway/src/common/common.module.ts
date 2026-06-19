import { Global, Module } from '@nestjs/common';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { getWalletServiceConfig } from '@app/shared';
import { WALLET_SERVICE_CLIENT } from './tokens';
import { WalletRpcClient } from './wallet-rpc.client';


@Global()
@Module({
  imports: [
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
  providers: [WalletRpcClient],
  exports: [WalletRpcClient],
})
export class CommonModule {}
