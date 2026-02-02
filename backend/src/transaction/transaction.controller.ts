// src/transaction/transaction.controller.ts
import { Controller, Get, Post, Body, Param, Query, UseGuards, Request } from '@nestjs/common';
import { TransactionService } from './transaction.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { TransactionType } from './transaction.entity';

@Controller('transaction')
@UseGuards(JwtAuthGuard)
export class TransactionController {
  constructor(private transactionService: TransactionService) {}

  @Post('deposit')
  async deposit(
    @Request() req: any,
    @Body() body: { walletId: string; amount: number; fromAddress?: string },
  ) {
    console.log('[Transaction] Deposit request:', body);
    return this.transactionService.deposit(
      req.user.userId,
      body.walletId,
      body.amount,
      body.fromAddress,
    );
  }

  @Post('withdraw')
  async withdraw(
    @Request() req: any,
    @Body() body: { walletId: string; amount: number; toAddress: string },
  ) {
    console.log('[Transaction] Withdraw request:', body);
    return this.transactionService.withdraw(
      req.user.userId,
      body.walletId,
      body.amount,
      body.toAddress,
    );
  }

  @Post('transfer')
  async transfer(
    @Request() req: any,
    @Body() body: { fromWalletId: string; toWalletId: string; amount: number },
  ) {
    console.log('[Transaction] Transfer request:', body);
    return this.transactionService.transfer(
      req.user.userId,
      body.fromWalletId,
      body.toWalletId,
      body.amount,
    );
  }

  @Get()
  async getTransactions(
    @Request() req: any,
    @Query('limit') limit?: string,
  ) {
    const limitNum = limit ? parseInt(limit) : 50;
    return this.transactionService.getTransactions(req.user.userId, limitNum);
  }

  @Get(':id')
  async getTransaction(
    @Request() req: any,
    @Param('id') transactionId: string,
  ) {
    return this.transactionService.getTransaction(transactionId, req.user.userId);
  }

  @Get('wallet/:walletId')
  async getWalletTransactions(
    @Request() req: any,
    @Param('walletId') walletId: string,
  ) {
    return this.transactionService.getWalletTransactions(walletId, req.user.userId);
  }
}
