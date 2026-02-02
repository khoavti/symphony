// src/transaction/transaction.service.ts
import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Transaction, TransactionType, TransactionStatus } from './transaction.entity';
import { WalletService } from '../wallet/wallet.service';

interface CreateTransactionDto {
  walletId: string;
  type: TransactionType;
  amount: number;
  toAddress?: string;
  fromAddress?: string;
  notes?: string;
  metadata?: Record<string, any>;
}

@Injectable()
export class TransactionService {
  constructor(
    @InjectRepository(Transaction)
    private transactionRepo: Repository<Transaction>,
    private walletService: WalletService,
  ) {}

  async createTransaction(userId: string, dto: CreateTransactionDto): Promise<Transaction> {
    const { walletId, type, amount, toAddress, fromAddress, notes, metadata } = dto;

    // Validate wallet belongs to user
    const wallet = await this.walletService.getWallet(walletId, userId);
    
    // Create transaction record
    const transaction = this.transactionRepo.create({
      userId,
      walletId,
      type,
      amount,
      toAddress,
      fromAddress,
      notes,
      metadata,
      status: TransactionStatus.PENDING,
      fee: this.calculateFee(amount),
      chain: wallet.chain,
    });

    return this.transactionRepo.save(transaction);
  }

  async deposit(userId: string, walletId: string, amount: number, fromAddress?: string): Promise<Transaction> {
    if (amount <= 0) {
      throw new BadRequestException('Amount must be greater than 0');
    }

    const transaction = await this.createTransaction(userId, {
      walletId,
      type: TransactionType.DEPOSIT,
      amount,
      fromAddress,
      notes: 'Deposit to wallet',
    });

    // Process deposit
    await this.processDeposit(transaction);
    
    const result = await this.transactionRepo.findOne({ where: { id: transaction.id } });
    return result!;
  }

  async withdraw(userId: string, walletId: string, amount: number, toAddress: string): Promise<Transaction> {
    if (amount <= 0) {
      throw new BadRequestException('Amount must be greater than 0');
    }

    if (!toAddress) {
      throw new BadRequestException('Recipient address is required');
    }

    // Check balance
    const balance = await this.walletService.getBalance(walletId, userId);
    const fee = this.calculateFee(amount);
    
    if (balance < amount + fee) {
      throw new BadRequestException('Insufficient balance');
    }

    const transaction = await this.createTransaction(userId, {
      walletId,
      type: TransactionType.WITHDRAW,
      amount,
      toAddress,
      notes: 'Withdrawal from wallet',
    });

    // Process withdrawal
    await this.processWithdrawal(transaction);
    
    const result = await this.transactionRepo.findOne({ where: { id: transaction.id } });
    return result!;
  }

  async transfer(userId: string, fromWalletId: string, toWalletId: string, amount: number): Promise<Transaction> {
    if (amount <= 0) {
      throw new BadRequestException('Amount must be greater than 0');
    }

    // Validate wallets
    const fromWallet = await this.walletService.getWallet(fromWalletId, userId);
    const toWallet = await this.walletService.getWallet(toWalletId, userId);

    if (fromWallet.chain !== toWallet.chain) {
      throw new BadRequestException('Cannot transfer between different chains');
    }

    // Check balance
    const balance = await this.walletService.getBalance(fromWalletId, userId);
    const fee = this.calculateFee(amount);
    
    if (balance < amount + fee) {
      throw new BadRequestException('Insufficient balance');
    }

    const transaction = await this.createTransaction(userId, {
      walletId: fromWalletId,
      type: TransactionType.TRANSFER,
      amount,
      fromAddress: fromWallet.address,
      toAddress: toWallet.address,
      notes: `Transfer to wallet ${toWallet.label || toWallet.id}`,
      metadata: { toWalletId },
    });

    // Process transfer
    await this.processTransfer(transaction, toWalletId);
    
    const result = await this.transactionRepo.findOne({ where: { id: transaction.id } });
    return result!;
  }

  private async processDeposit(transaction: Transaction): Promise<void> {
    try {
      // Update status to processing
      transaction.status = TransactionStatus.PROCESSING;
      await this.transactionRepo.save(transaction);

      // Simulate blockchain confirmation (in real app, wait for confirmations)
      transaction.txHash = `0x${Math.random().toString(16).slice(2).padEnd(64, '0')}`;
      
      // Update wallet balance
      await this.walletService.updateBalance(
        transaction.walletId,
        transaction.userId,
        Number(transaction.amount),
      );

      // Mark as completed
      transaction.status = TransactionStatus.COMPLETED;
      transaction.completedAt = new Date();
      await this.transactionRepo.save(transaction);

      console.log('[Transaction] Deposit completed:', transaction.id);
    } catch (error) {
      transaction.status = TransactionStatus.FAILED;
      await this.transactionRepo.save(transaction);
      throw error;
    }
  }

  private async processWithdrawal(transaction: Transaction): Promise<void> {
    try {
      transaction.status = TransactionStatus.PROCESSING;
      await this.transactionRepo.save(transaction);

      // Simulate blockchain broadcast
      transaction.txHash = `0x${Math.random().toString(16).slice(2).padEnd(64, '0')}`;
      
      // Deduct from wallet balance (amount + fee)
      await this.walletService.updateBalance(
        transaction.walletId,
        transaction.userId,
        -(Number(transaction.amount) + Number(transaction.fee)),
      );

      transaction.status = TransactionStatus.COMPLETED;
      transaction.completedAt = new Date();
      await this.transactionRepo.save(transaction);

      console.log('[Transaction] Withdrawal completed:', transaction.id);
    } catch (error) {
      transaction.status = TransactionStatus.FAILED;
      await this.transactionRepo.save(transaction);
      throw error;
    }
  }

  private async processTransfer(transaction: Transaction, toWalletId: string): Promise<void> {
    try {
      transaction.status = TransactionStatus.PROCESSING;
      await this.transactionRepo.save(transaction);

      transaction.txHash = `0x${Math.random().toString(16).slice(2).padEnd(64, '0')}`;
      
      // Deduct from source wallet (amount + fee)
      await this.walletService.updateBalance(
        transaction.walletId,
        transaction.userId,
        -(Number(transaction.amount) + Number(transaction.fee)),
      );

      // Add to destination wallet
      await this.walletService.updateBalance(
        toWalletId,
        transaction.userId,
        Number(transaction.amount),
      );

      transaction.status = TransactionStatus.COMPLETED;
      transaction.completedAt = new Date();
      await this.transactionRepo.save(transaction);

      console.log('[Transaction] Transfer completed:', transaction.id);
    } catch (error) {
      transaction.status = TransactionStatus.FAILED;
      await this.transactionRepo.save(transaction);
      throw error;
    }
  }

  private calculateFee(amount: number): number {
    // Simple fee calculation: 0.1% of amount, minimum 0.001
    return Math.max(Number(amount) * 0.001, 0.001);
  }

  async getTransactions(userId: string, limit: number = 50): Promise<Transaction[]> {
    return this.transactionRepo.find({
      where: { userId },
      order: { createdAt: 'DESC' },
      take: limit,
    });
  }

  async getTransaction(transactionId: string, userId: string): Promise<Transaction> {
    const transaction = await this.transactionRepo.findOne({
      where: { id: transactionId, userId },
    });
    
    if (!transaction) {
      throw new NotFoundException('Transaction not found');
    }
    
    return transaction;
  }

  async getWalletTransactions(walletId: string, userId: string): Promise<Transaction[]> {
    // Verify wallet ownership
    await this.walletService.getWallet(walletId, userId);
    
    return this.transactionRepo.find({
      where: { walletId },
      order: { createdAt: 'DESC' },
    });
  }
}
