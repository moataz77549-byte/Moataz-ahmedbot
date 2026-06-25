import { Module } from '@nestjs/common';
import { TelegramService } from './services/telegram.service';
import { TelegramController } from './controllers/telegram.controller';
import { PrismaModule } from '../../../prisma/prisma.module';
import { VaultModule } from '../../vault/vault.module';

@Module({
  imports: [PrismaModule, VaultModule],
  controllers: [TelegramController],
  providers: [TelegramService],
  exports: [TelegramService],
})
export class TelegramModule {}
