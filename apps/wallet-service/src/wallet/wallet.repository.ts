import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { WalletEntity } from '@app/shared';


@Injectable()
export class WalletRepository {
  constructor(
    @InjectRepository(WalletEntity)
    private readonly repo: Repository<WalletEntity>,
  ) {}

  findByUserId(userId: string): Promise<WalletEntity | null> {
    return this.repo.findOne({ where: { userId } });
  }


  async create(userId: string): Promise<WalletEntity> {
    const wallet = this.repo.create({ userId, balance: '0.00' });
    return this.repo.save(wallet);
  }
}
