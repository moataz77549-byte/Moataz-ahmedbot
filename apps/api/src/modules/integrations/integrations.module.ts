import { Module } from '@nestjs/common';
import { GithubModule } from './github/github.module';
import { RailwayModule } from './railway/railway.module';
import { TelegramModule } from './telegram/telegram.module';

@Module({
  imports: [GithubModule, RailwayModule, TelegramModule],
  exports: [GithubModule, RailwayModule, TelegramModule],
})
export class IntegrationsModule {}
