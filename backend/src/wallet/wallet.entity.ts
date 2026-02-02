// src/wallet/wallet.entity.ts
import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn, ManyToOne } from 'typeorm';
import { User } from '../users/user.entity';

export enum WalletChain {
  ETHEREUM = 'ETHEREUM',
  BITCOIN = 'BITCOIN',
  SOLANA = 'SOLANA',
  POLYGON = 'POLYGON',
  BINANCE_SMART_CHAIN = 'BINANCE_SMART_CHAIN',
}

export enum WalletNetwork {
  MAINNET = 'MAINNET',
  TESTNET = 'TESTNET',
}

export enum WalletStatus {
  ACTIVE = 'ACTIVE',
  FROZEN = 'FROZEN',
  CLOSED = 'CLOSED',
}

@Entity('wallets')
export class Wallet {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column()
  userId!: string;

  @Column()
  address!: string;

  @Column({
    type: 'enum',
    enum: WalletChain,
    default: WalletChain.ETHEREUM,
  })
  chain!: WalletChain;

  @Column({
    type: 'enum',
    enum: WalletNetwork,
    default: WalletNetwork.TESTNET,
  })
  network!: WalletNetwork;

  @Column({
    type: 'enum',
    enum: WalletStatus,
    default: WalletStatus.ACTIVE,
  })
  status!: WalletStatus;

  @Column({ type: 'numeric', precision: 20, scale: 8, default: 0 })
  balance!: number;

  @Column({ nullable: true })
  label!: string; // User-defined wallet name

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;

  @ManyToOne(() => User, user => user.wallets, { onDelete: 'CASCADE' })
  user!: User;
}
