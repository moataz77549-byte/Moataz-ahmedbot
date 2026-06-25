import { Module } from '@nestjs/common';
import { BrainService } from './services/brain.service';
import { QdrantService } from './services/qdrant.service';
import { BrainController } from './controllers/brain.controller';
import { EmbeddingPipeline } from './pipelines/embedding.pipeline';
import { PrismaModule } from '../../prisma/prisma.module';
import { AiGatewayModule } from '../ai-gateway/ai-gateway.module';

@Module({
  imports: [PrismaModule, AiGatewayModule],
  controllers: [BrainController],
  providers: [BrainService, QdrantService, EmbeddingPipeline],
  exports: [BrainService, QdrantService],
})
export class BrainModule {}
