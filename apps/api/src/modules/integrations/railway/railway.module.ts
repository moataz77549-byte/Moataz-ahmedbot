import { Module } from '@nestjs/common';
import { RailwayService } from './services/railway.service';
import { RailwayController } from './controllers/railway.controller';
import { PrismaModule } from '../../../prisma/prisma.module';
import { VaultModule } from '../../vault/vault.module';

@Module({
  imports: [PrismaModule, VaultModule],
  controllers: [RailwayController],
  providers: [RailwayService],
  exports: [RailwayService],
})
export class RailwayModule {}
