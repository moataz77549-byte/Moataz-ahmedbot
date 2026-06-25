import { Injectable } from '@nestjs/common';
import { AiGatewayService } from '../../ai-gateway/ai-gateway.service';

@Injectable()
export class EmbeddingPipeline {
  constructor(private aiGateway: AiGatewayService) {}

  async generateEmbedding(text: string): Promise<number[]> {
    return await this.aiGateway.createEmbedding(text);
  }

  chunkText(text: string, size = 1000, overlap = 200): string[] {
    const chunks: string[] = [];
    let start = 0;
    while (start < text.length) {
      const end = start + size;
      chunks.push(text.slice(start, end));
      start += size - overlap;
    }
    return chunks;
  }
}
