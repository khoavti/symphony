// src/portfolio/portfolio.entity.ts
import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { User } from '../users/user.entity';
import { Asset } from '../asset/asset.entity';
import { Wallet } from '../wallet/wallet.entity';

@Entity('portfolio')
export class Portfolio {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ name: 'user_id' })
  userId!: string;

  @Column({ name: 'wallet_id' })
  walletId!: string;

  @Column({ name: 'asset_id' })
  assetId!: string;

  @Column('decimal', { precision: 20, scale: 8 })
  quantity!: number; // Amount held

  @Column('decimal', { precision: 20, scale: 8 })
  averageCost!: number; // Average purchase price

  @Column('decimal', { precision: 20, scale: 2 })
  currentValue!: number; // Current USD value

  @Column('decimal', { precision: 10, scale: 4 })
  profitLoss!: number; // % profit/loss

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt!: Date;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user!: User;

  @ManyToOne(() => Wallet, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'wallet_id' })
  wallet!: Wallet;

  @ManyToOne(() => Asset)
  @JoinColumn({ name: 'asset_id' })
  asset!: Asset;
}
