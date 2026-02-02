import { Controller, Get, Post, Put, Body, Param, UseGuards, Request } from '@nestjs/common';
import { WalletService } from './wallet.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { WalletChain, WalletNetwork } from './wallet.entity';

@Controller('wallet')
export class WalletController {
  constructor(private walletService: WalletService) {}

  @Post('create')
  @UseGuards(JwtAuthGuard)
  async createWallet(
    @Request() req: any,
    @Body() body: { chain?: WalletChain; network?: WalletNetwork; label?: string },
  ) {
    console.log('[Wallet Controller] Creating wallet for user:', req.user.userId);
    return this.walletService.createWallet(req.user.userId, body);
  }

  @Get()
  @UseGuards(JwtAuthGuard)
  async getWallets(@Request() req: any) {
    console.log('[Wallet Controller] Fetching wallets for user:', req.user.userId);
    return this.walletService.getWallets(req.user.userId);
  }

  @Get('total-balance')
  @UseGuards(JwtAuthGuard)
  async getTotalBalance(@Request() req: any) {
    console.log('[Wallet Controller] Fetching total balance for user:', req.user.userId);
    const balance = await this.walletService.getTotalBalance(req.user.userId);
    return { balance, currency: 'USD' };
  }

  @Get(':walletId')
  @UseGuards(JwtAuthGuard)
  async getWallet(@Request() req: any, @Param('walletId') walletId: string) {
    console.log('[Wallet Controller] Fetching wallet:', walletId);
    return this.walletService.getWallet(walletId, req.user.userId);
  }

  @Get(':walletId/balance')
  @UseGuards(JwtAuthGuard)
  async getBalance(@Request() req: any, @Param('walletId') walletId: string) {
    console.log('[Wallet Controller] Fetching balance for wallet:', walletId);
    const balance = await this.walletService.getBalance(walletId, req.user.userId);
    return { balance, currency: 'USD' };
  }

  @Put(':walletId/label')
  @UseGuards(JwtAuthGuard)
  async updateLabel(
    @Request() req: any,
    @Param('walletId') walletId: string,
    @Body() body: { label: string },
  ) {
    return this.walletService.updateWalletLabel(walletId, req.user.userId, body.label);
  }

  @Put(':walletId/freeze')
  @UseGuards(JwtAuthGuard)
  async freezeWallet(@Request() req: any, @Param('walletId') walletId: string) {
    return this.walletService.freezeWallet(walletId, req.user.userId);
  }

  @Put(':walletId/activate')
  @UseGuards(JwtAuthGuard)
  async activateWallet(@Request() req: any, @Param('walletId') walletId: string) {
    return this.walletService.activateWallet(walletId, req.user.userId);
  }
}
