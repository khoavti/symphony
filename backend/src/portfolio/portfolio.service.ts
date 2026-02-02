// src/portfolio/portfolio.service.ts
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Portfolio } from './portfolio.entity';
import { AssetService } from '../asset/asset.service';
import { WalletService } from '../wallet/wallet.service';

interface PortfolioSummary {
  totalValue: number;
  totalProfitLoss: number;
  totalProfitLossPercent: number;
  holdings: Array<{
    asset: any;
    quantity: number;
    currentValue: number;
    profitLoss: number;
    profitLossPercent: number;
    allocation: number;
  }>;
}

@Injectable()
export class PortfolioService {
  constructor(
    @InjectRepository(Portfolio)
    private portfolioRepo: Repository<Portfolio>,
    private assetService: AssetService,
    private walletService: WalletService,
  ) {}

  async getPortfolio(userId: string): Promise<PortfolioSummary> {
    const holdings = await this.portfolioRepo.find({
      where: { userId },
      relations: ['asset', 'wallet'],
    });

    // Calculate total value
    let totalValue = 0;
    let totalCost = 0;

    const holdingsData = holdings.map((holding) => {
      const quantity = Number(holding.quantity);
      const currentPrice = Number(holding.asset.currentPrice);
      const averageCost = Number(holding.averageCost);
      
      const currentValue = quantity * currentPrice;
      const costBasis = quantity * averageCost;
      const profitLoss = currentValue - costBasis;
      const profitLossPercent = costBasis > 0 ? (profitLoss / costBasis) * 100 : 0;

      totalValue += currentValue;
      totalCost += costBasis;

      return {
        asset: {
          symbol: holding.asset.symbol,
          name: holding.asset.name,
          type: holding.asset.type,
          currentPrice,
          priceChange24h: holding.asset.priceChange24h,
        },
        quantity,
        currentValue,
        profitLoss,
        profitLossPercent,
        allocation: 0, // Will calculate after
      };
    });

    // Calculate allocation percentages
    holdingsData.forEach((h) => {
      h.allocation = totalValue > 0 ? (h.currentValue / totalValue) * 100 : 0;
    });

    const totalProfitLoss = totalValue - totalCost;
    const totalProfitLossPercent = totalCost > 0 ? (totalProfitLoss / totalCost) * 100 : 0;

    return {
      totalValue,
      totalProfitLoss,
      totalProfitLossPercent,
      holdings: holdingsData,
    };
  }

  async addHolding(
    userId: string,
    walletId: string,
    assetId: string,
    quantity: number,
    purchasePrice: number,
  ): Promise<Portfolio> {
    // Verify wallet ownership
    await this.walletService.getWallet(walletId, userId);
    
    // Check if holding exists
    let holding = await this.portfolioRepo.findOne({
      where: { userId, walletId, assetId },
    });

    if (holding) {
      // Update existing holding (average cost)
      const existingQuantity = Number(holding.quantity);
      const existingCost = Number(holding.averageCost);
      const newQuantity = existingQuantity + quantity;
      const newAverageCost = 
        (existingQuantity * existingCost + quantity * purchasePrice) / newQuantity;

      holding.quantity = newQuantity;
      holding.averageCost = newAverageCost;
    } else {
      // Create new holding
      holding = this.portfolioRepo.create({
        userId,
        walletId,
        assetId,
        quantity,
        averageCost: purchasePrice,
        currentValue: 0,
        profitLoss: 0,
      });
    }

    // Update current value
    const asset = await this.assetService.getAssetById(assetId);
    if (asset) {
      holding.currentValue = Number(holding.quantity) * Number(asset.currentPrice);
      const costBasis = Number(holding.quantity) * Number(holding.averageCost);
      holding.profitLoss = ((holding.currentValue - costBasis) / costBasis) * 100;
    }

    return this.portfolioRepo.save(holding);
  }

  async removeHolding(
    userId: string,
    walletId: string,
    assetId: string,
    quantity: number,
  ): Promise<Portfolio | null> {
    const holding = await this.portfolioRepo.findOne({
      where: { userId, walletId, assetId },
    });

    if (!holding) {
      return null;
    }

    const newQuantity = Number(holding.quantity) - quantity;

    if (newQuantity <= 0) {
      await this.portfolioRepo.remove(holding);
      return null;
    }

    holding.quantity = newQuantity;
    
    // Update current value
    const asset = await this.assetService.getAssetById(assetId);
    if (asset) {
      holding.currentValue = newQuantity * Number(asset.currentPrice);
      const costBasis = newQuantity * Number(holding.averageCost);
      holding.profitLoss = ((holding.currentValue - costBasis) / costBasis) * 100;
    }

    return this.portfolioRepo.save(holding);
  }
}
