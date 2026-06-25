import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../../common/prisma.service';
import { QdrantService } from './qdrant.service';
import { EmbeddingPipeline } from '../pipelines/embedding.pipeline';
import { AddMemoryDto, SearchMemoryDto, CreateKnowledgeBaseDto } from '../dto/brain.dto';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class BrainService {
  constructor(
    private prisma: PrismaService,
    private qdrant: QdrantService,
    private embeddingPipeline: EmbeddingPipeline,
  ) {}

  async createKnowledgeBase(userId: string, dto: CreateKnowledgeBaseDto) {
    return this.prisma.knowledgeBase.create({
      data: {
        ...dto,
        userId,
      },
    });
  }

  async addMemory(userId: string, dto: AddMemoryDto) {
    const vectorId = uuidv4();
    const embedding = await this.embeddingPipeline.generateEmbedding(dto.content);

    const memory = await this.prisma.memoryEntry.create({
      data: {
        userId,
        knowledgeBaseId: dto.knowledgeBaseId,
        type: dto.type,
        content: dto.content,
        metadata: dto.metadata,
        vectorId,
      },
    });

    await this.qdrant.upsert(vectorId, embedding, {
      userId,
      memoryId: memory.id,
      knowledgeBaseId: dto.knowledgeBaseId,
      type: dto.type,
    });

    return memory;
  }

  async semanticSearch(userId: string, dto: SearchMemoryDto) {
    const embedding = await this.embeddingPipeline.generateEmbedding(dto.query);
    
    const filter: any = {
      must: [
        { key: 'userId', match: { value: userId } }
      ]
    };

    if (dto.knowledgeBaseId) {
      filter.must.push({ key: 'knowledgeBaseId', match: { value: dto.knowledgeBaseId } });
    }

    if (dto.type) {
      filter.must.push({ key: 'type', match: { value: dto.type } });
    }

    const results = await this.qdrant.search(embedding, filter);
    
    // Enrich with database content
    const memoryIds: string[] = results.map(r => String(r.payload?.memoryId || ''));
    const validMemoryIds = memoryIds.filter(id => id !== '');
    const memories = await this.prisma.memoryEntry.findMany({
      where: { id: { in: validMemoryIds } },
    });

    return results.map(r => ({
      score: r.score,
      memory: memories.find(m => m.id === r.payload.memoryId),
    }));
  }

  async getRAGContext(userId: string, query: string, knowledgeBaseId?: string) {
    const results = await this.semanticSearch(userId, { query, knowledgeBaseId });
    return results
      .filter(r => r.score > 0.7)
      .map(r => r.memory.content)
      .join('\n---\n');
  }
}
