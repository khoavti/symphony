import { Injectable, OnModuleInit } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from './users/user.entity';
import { AssetService } from './asset/asset.service';
import * as bcrypt from 'bcrypt';

@Injectable()
export class InitDbService implements OnModuleInit {
  constructor(
    @InjectRepository(User)
    private userRepo: Repository<User>,
    private assetService: AssetService,
  ) {}

  async onModuleInit() {
    // Initialize default user
    const existingUser = await this.userRepo.findOne({
      where: { email: 'admin@test.com' },
    });

    if (!existingUser) {
      const hashedPassword = await bcrypt.hash('admin123', 10);
      await this.userRepo.save({
        email: 'admin@test.com',
        password: hashedPassword,
      });
      console.log('✅ Default user created:');
      console.log('   Email: admin@test.com');
      console.log('   Password: admin123');
    } else {
      console.log('✅ Default user already exists');
      console.log('   Email: admin@test.com');
      console.log('   Password: admin123');
    }

    // Initialize default assets
    await this.assetService.initializeDefaultAssets();
    console.log('✅ Default assets initialized');
  }
}
