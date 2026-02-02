// src/portfolio/portfolio.controller.ts
import { Controller, Get, UseGuards, Request } from '@nestjs/common';
import { PortfolioService } from './portfolio.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('portfolio')
@UseGuards(JwtAuthGuard)
export class PortfolioController {
  constructor(private portfolioService: PortfolioService) {}

  @Get()
  async getPortfolio(@Request() req: any) {
    return this.portfolioService.getPortfolio(req.user.userId);
  }
}
