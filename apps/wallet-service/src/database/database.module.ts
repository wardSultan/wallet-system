import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { getDatabaseConfig, TransactionEntity, WalletEntity } from '@app/shared';
import { SchemaConstraintsService } from './schema-constraints.service';


@Module({
  imports: [
    TypeOrmModule.forRootAsync({
      useFactory: () => {
        const config = getDatabaseConfig();
        return {
          type: 'mysql',
          host: config.host,
          port: config.port,
          username: config.username,
          password: config.password,
          database: config.database,
          entities: [WalletEntity, TransactionEntity],
          synchronize: config.synchronize,
          logging: config.logging,
          retryAttempts: 15,
          retryDelay: 3000,
       
          extra: {
            connectionLimit: 20,
            waitForConnections: true,
          },
        };
      },
    }),
  ],
  providers: [SchemaConstraintsService],
})
export class DatabaseModule {}
