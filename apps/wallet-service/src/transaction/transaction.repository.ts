import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { TransactionEntity, TransactionStatus } from '@app/shared';

@Injectable()
export class TransactionRepository {
  constructor(
    @InjectRepository(TransactionEntity)
    private readonly repo: Repository<TransactionEntity>,
  ) {}

  findById(id: string): Promise<TransactionEntity | null> {
    return this.repo.findOne({ where: { id } });
  }

  findByIdempotencyKey(key: string): Promise<TransactionEntity | null> {
    return this.repo.findOne({ where: { idempotencyKey: key } });
  }

  create(data: {
    id: string;
    fromUserId: string;
    toUserId: string;
    amount: string;
    idempotencyKey: string | null;
  }): Promise<TransactionEntity> {
    const tx = this.repo.create({ ...data, status: TransactionStatus.PENDING });
    return this.repo.save(tx);
  }

  async markFailed(id: string, reason: string): Promise<void> {

    await this.repo
      .createQueryBuilder()
      .update(TransactionEntity)
      .set({ status: TransactionStatus.FAILED, failureReason: reason })
      .where('id = :id AND status = :pending', {
        id,
        pending: TransactionStatus.PENDING,
      })
      .execute();
  }
}
