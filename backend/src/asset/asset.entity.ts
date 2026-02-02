// src/asset/asset.entity.ts
import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn } from 'typeorm';

export enum AssetType {
  CRYPTOCURRENCY = 'CRYPTOCURRENCY',
  TOKEN = 'TOKEN',
  TOKENIZED_ASSET = 'TOKENIZED_ASSET', // RWA
  STABLECOIN = 'STABLECOIN',
}

@Entity('assets')
export class Asset {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ unique: true })
  symbol!: string; // BTC, ETH, USDT, etc.

  @Column()
  name!: string; // Bitcoin, Ethereum, etc.

  @Column({
    type: 'enum',
    enum: AssetType,
  })
  type!: AssetType;

  @Column({ nullable: true })
  contractAddress!: string; // For tokens

  @Column({ nullable: true })
  chain!: string; // Blockchain network

  @Column('decimal', { precision: 20, scale: 8 })
  currentPrice!: number; // Current USD price

  @Column('decimal', { precision: 10, scale: 4, default: 0 })
  priceChange24h!: number; // % change in 24h

  @Column({ nullable: true })
  icon!: string; // Icon URL

  @Column({ default: true })
  isActive!: boolean;

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt!: Date;
}
