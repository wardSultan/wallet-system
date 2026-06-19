import { Injectable, Logger, OnApplicationBootstrap } from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';

const SELF_TRANSFER_CHECK = 'chk_transactions_distinct_users';


@Injectable()
export class SchemaConstraintsService implements OnApplicationBootstrap {
  private readonly logger = new Logger(SchemaConstraintsService.name);

  constructor(@InjectDataSource() private readonly dataSource: DataSource) {}

  async onApplicationBootstrap(): Promise<void> {
    try {
      const existing = await this.dataSource.query(
        `SELECT 1 FROM information_schema.CHECK_CONSTRAINTS
          WHERE CONSTRAINT_SCHEMA = DATABASE() AND CONSTRAINT_NAME = ?`,
        [SELF_TRANSFER_CHECK],
      );

      if (existing.length > 0) {
        this.logger.log(`CHECK constraint ${SELF_TRANSFER_CHECK} already present.`);
        return;
      }

      await this.dataSource.query(
        'ALTER TABLE `transactions` ' +
          `ADD CONSTRAINT \`${SELF_TRANSFER_CHECK}\` ` +
          'CHECK (`fromUserId` <> `toUserId`)',
      );
      this.logger.log(`Added CHECK constraint ${SELF_TRANSFER_CHECK}.`);
    } catch (error) {
      
      this.logger.warn(
        `Could not ensure CHECK constraint ${SELF_TRANSFER_CHECK}: ` +
          `${(error as Error).message}`,
      );
    }
  }
}
