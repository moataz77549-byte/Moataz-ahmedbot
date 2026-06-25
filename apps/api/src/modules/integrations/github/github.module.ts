import { Module } from '@nestjs/common';
import { GithubService } from './services/github.service';
import { GithubController } from './controllers/github.controller';
import { PrismaModule } from '../../../prisma/prisma.module';
import { VaultModule } from '../../vault/vault.module';

@Module({
  imports: [PrismaModule, VaultModule],
  controllers: [GithubController],
  providers: [GithubService],
  exports: [GithubService],
})
export class GithubModule {}
