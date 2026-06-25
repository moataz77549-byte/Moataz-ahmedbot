import { Injectable, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { QdrantClient } from '@qdrant/js-client-rest';

@Injectable()
export class QdrantService implements OnModuleInit {
  private client: QdrantClient;
  private readonly collectionName = 'moataz_memories';

  constructor(private config: ConfigService) {
    this.client = new QdrantClient({
      url: this.config.get('QDRANT_URL', 'http://localhost:6333'),
      apiKey: this.config.get('QDRANT_API_KEY'),
    });
  }

  async onModuleInit() {
    await this.ensureCollection();
  }

  private async ensureCollection() {
    const collections = await this.client.getCollections();
    const exists = collections.collections.some(c => c.name === this.collectionName);

    if (!exists) {
      await this.client.createCollection(this.collectionName, {
        vectors: {
          size: 1536, // OpenAI standard
          distance: 'Cosine',
        },
      });
    }
  }

  async upsert(id: string, vector: number[], payload: any) {
    await this.client.upsert(this.collectionName, {
      wait: true,
      points: [
        {
          id,
          vector,
          payload,
        },
      ],
    });
  }

  async search(vector: number[], filter?: any, limit = 5) {
    return this.client.search(this.collectionName, {
      vector,
      filter,
      limit,
      with_payload: true,
    });
  }

  async delete(id: string) {
    await this.client.delete(this.collectionName, {
      points: [id],
    });
  }
}
