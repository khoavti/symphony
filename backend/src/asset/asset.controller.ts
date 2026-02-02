// src/asset/asset.controller.ts
import { Controller, Get, UseGuards } from '@nestjs/common';
import { AssetService } from './asset.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('asset')
export class AssetController {
  constructor(private assetService: AssetService) {}

  @Get()
  @UseGuards(JwtAuthGuard)
  async getAllAssets() {
    return this.assetService.getAllAssets();
  }

  @Get('update-prices')
  @UseGuards(JwtAuthGuard)
  async updatePrices() {
    await this.assetService.updatePrices();
    return { message: 'Prices updated' };
  }
}
