import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';


@Entity('wallets')
export class WalletEntity {
  @PrimaryGeneratedColumn('increment', { type: 'bigint' })
  id: string;

  @Index('uq_wallets_user_id', { unique: true })
  @Column({ type: 'varchar', length: 64 })
  userId: string;

  @Column({ type: 'decimal', precision: 20, scale: 2, default: 0 })
  balance: string;

  @CreateDateColumn({ type: 'datetime', precision: 6 })
  createdAt: Date;

  @UpdateDateColumn({ type: 'datetime', precision: 6 })
  updatedAt: Date;
}
