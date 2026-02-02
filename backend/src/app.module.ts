// src/app.module.ts
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { HealthModule } from './health/health.module';
import { WalletModule } from './wallet/wallet.module';
import { TransactionModule } from './transaction/transaction.module';
import { AssetModule } from './asset/asset.module';
import { PortfolioModule } from './portfolio/portfolio.module';
import { User } from './users/user.entity';
import { Wallet } from './wallet/wallet.entity';
import { Transaction } from './transaction/transaction.entity';
import { Asset } from './asset/asset.entity';
import { Portfolio } from './portfolio/portfolio.entity';
import { InitDbService } from './init-db.service';

@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: 'postgres',
      host: 'postgres',
      port: 5432,
      username: 'admin',
      password: 'admin',
      database: 'authdb',
      entities: [User, Wallet, Transaction, Asset, Portfolio],
      synchronize: true,
    }),
    TypeOrmModule.forFeature([User, Wallet, Transaction, Asset, Portfolio]),
    PassportModule.register({ defaultStrategy: 'jwt' }),
    JwtModule.register({
      secret: process.env.JWT_SECRET || 'supersecret',
      signOptions: { expiresIn: '1h' },
    }),
    AuthModule,
    UsersModule,
    HealthModule,
    WalletModule,
    TransactionModule,
    AssetModule,
    PortfolioModule,
  ],
  providers: [InitDbService],
})
export class AppModule {}
