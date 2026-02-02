// src/asset/asset.service.ts
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Asset, AssetType } from './asset.entity';

@Injectable()
export class AssetService {
  constructor(
    @InjectRepository(Asset)
    private assetRepo: Repository<Asset>,
  ) {}

  async initializeDefaultAssets(): Promise<void> {
    const defaultAssets = [
      {
        symbol: 'BTC',
        name: 'Bitcoin',
        type: AssetType.CRYPTOCURRENCY,
        currentPrice: 45000,
        priceChange24h: 2.5,
        chain: 'BITCOIN',
      },
      {
        symbol: 'ETH',
        name: 'Ethereum',
        type: AssetType.CRYPTOCURRENCY,
        currentPrice: 2500,
        priceChange24h: 3.2,
        chain: 'ETHEREUM',
      },
      {
        symbol: 'SOL',
        name: 'Solana',
        type: AssetType.CRYPTOCURRENCY,
        currentPrice: 100,
        priceChange24h: -1.5,
        chain: 'SOLANA',
      },
      {
        symbol: 'USDT',
        name: 'Tether USD',
        type: AssetType.STABLECOIN,
        currentPrice: 1,
        priceChange24h: 0.01,
        chain: 'ETHEREUM',
      },
      {
        symbol: 'USDC',
        name: 'USD Coin',
        type: AssetType.STABLECOIN,
        currentPrice: 1,
        priceChange24h: 0.02,
        chain: 'ETHEREUM',
      },
      {
        symbol: 'MATIC',
        name: 'Polygon',
        type: AssetType.CRYPTOCURRENCY,
        currentPrice: 0.85,
        priceChange24h: 5.3,
        chain: 'POLYGON',
      },
    ];

    for (const assetData of defaultAssets) {
      const exists = await this.assetRepo.findOne({ where: { symbol: assetData.symbol } });
      if (!exists) {
        const asset = this.assetRepo.create(assetData);
        await this.assetRepo.save(asset);
        console.log('[Asset] Created default asset:', assetData.symbol);
      }
    }
  }

  async getAllAssets(): Promise<Asset[]> {
    return this.assetRepo.find({ where: { isActive: true } });
  }

  async getAsset(symbol: string): Promise<Asset | null> {
    return this.assetRepo.findOne({ where: { symbol } });
  }

  async getAssetById(id: string): Promise<Asset | null> {
    return this.assetRepo.findOne({ where: { id } });
  }

  async updatePrices(): Promise<void> {
    // Mock price update - in real app, fetch from external API
    const assets = await this.getAllAssets();
    
    for (const asset of assets) {
      if (asset.type !== AssetType.STABLECOIN) {
        // Random price fluctuation -5% to +5%
        const change = (Math.random() - 0.5) * 0.1;
        asset.currentPrice = Number(asset.currentPrice) * (1 + change);
        asset.priceChange24h = change * 100;
        await this.assetRepo.save(asset);
      }
    }
    
    console.log('[Asset] Prices updated');
  }
}
