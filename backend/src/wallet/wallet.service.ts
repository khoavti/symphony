import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Wallet, WalletChain, WalletNetwork, WalletStatus } from './wallet.entity';

interface CreateWalletDto {
  chain?: WalletChain;
  network?: WalletNetwork;
  label?: string;
}

@Injectable()
export class WalletService {
  constructor(
    @InjectRepository(Wallet)
    private walletRepo: Repository<Wallet>,
  ) {}

  async createWallet(userId: string, dto?: CreateWalletDto): Promise<Wallet> {
    const chain = dto?.chain || WalletChain.ETHEREUM;
    const network = dto?.network || WalletNetwork.TESTNET;
    const label = dto?.label || `${chain} Wallet`;

    console.log('[Wallet] Creating wallet for user:', userId, 'chain:', chain);

    // Generate mock address based on chain
    const mockAddress = this.generateMockAddress(chain);

    const wallet = this.walletRepo.create({
      userId,
      address: mockAddress,
      chain,
      network,
      label,
      balance: 0,
      status: WalletStatus.ACTIVE,
    });

    await this.walletRepo.save(wallet);
    console.log('[Wallet] Wallet created:', wallet.id, 'address:', mockAddress);
    return wallet;
  }

  private generateMockAddress(chain: WalletChain): string {
    switch (chain) {
      case WalletChain.ETHEREUM:
      case WalletChain.POLYGON:
      case WalletChain.BINANCE_SMART_CHAIN:
        return `0x${Math.random().toString(16).slice(2).padEnd(40, '0')}`;
      case WalletChain.BITCOIN:
        return `bc1q${Math.random().toString(36).slice(2, 34)}`;
      case WalletChain.SOLANA:
        return Math.random().toString(36).slice(2, 34) + Math.random().toString(36).slice(2, 12);
      default:
        return `0x${Math.random().toString(16).slice(2).padEnd(40, '0')}`;
    }
  }

  async getWallets(userId: string): Promise<Wallet[]> {
    return this.walletRepo.find({ 
      where: { userId },
      order: { createdAt: 'DESC' },
    });
  }

  async getWallet(walletId: string, userId: string): Promise<Wallet> {
    const wallet = await this.walletRepo.findOne({ 
      where: { id: walletId, userId } 
    });
    if (!wallet) {
      throw new NotFoundException('Wallet not found');
    }
    return wallet;
  }

  async getWalletByChain(userId: string, chain: WalletChain): Promise<Wallet | null> {
    return this.walletRepo.findOne({ 
      where: { userId, chain, status: WalletStatus.ACTIVE } 
    });
  }

  async getBalance(walletId: string, userId: string): Promise<number> {
    const wallet = await this.getWallet(walletId, userId);
    return Number(wallet.balance);
  }

  async getTotalBalance(userId: string): Promise<number> {
    const wallets = await this.getWallets(userId);
    return wallets.reduce((sum, w) => sum + Number(w.balance), 0);
  }

  async updateBalance(walletId: string, userId: string, amount: number): Promise<Wallet> {
    const wallet = await this.getWallet(walletId, userId);
    
    const newBalance = Number(wallet.balance) + amount;
    if (newBalance < 0) {
      throw new BadRequestException('Insufficient balance');
    }

    wallet.balance = newBalance;
    return this.walletRepo.save(wallet);
  }

  async updateWalletLabel(walletId: string, userId: string, label: string): Promise<Wallet> {
    const wallet = await this.getWallet(walletId, userId);
    wallet.label = label;
    return this.walletRepo.save(wallet);
  }

  async freezeWallet(walletId: string, userId: string): Promise<Wallet> {
    const wallet = await this.getWallet(walletId, userId);
    wallet.status = WalletStatus.FROZEN;
    return this.walletRepo.save(wallet);
  }

  async activateWallet(walletId: string, userId: string): Promise<Wallet> {
    const wallet = await this.getWallet(walletId, userId);
    wallet.status = WalletStatus.ACTIVE;
    return this.walletRepo.save(wallet);
  }
}
