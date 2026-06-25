import { Injectable, Logger } from '@nestjs/common';
import { CacheService } from '../../common/redis/cache.service';
import { v4 as uuidv4 } from 'uuid';

export interface ProcessedFile {
  id: string;
  originalName: string;
  mimeType: string;
  size: number;
  chunks: string[];
  metadata: Record<string, any>;
  processedAt: string;
}

export interface FileChunk {
  index: number;
  content: string;
  tokens: number;
}

@Injectable()
export class FileProcessorService {
  private readonly logger = new Logger(FileProcessorService.name);
  private readonly CHUNK_SIZE = 1500; // characters per chunk for vector ingestion
  private readonly MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB

  constructor(private cache: CacheService) {}

  async processBuffer(
    buffer: Buffer,
    originalName: string,
    mimeType: string,
    userId: string,
  ): Promise<ProcessedFile> {
    if (buffer.length > this.MAX_FILE_SIZE) {
      throw new Error(`File too large. Maximum size: ${this.MAX_FILE_SIZE / 1024 / 1024}MB`);
    }

    const content = await this.extractContent(buffer, mimeType, originalName);
    const chunks = this.chunkText(content);

    const file: ProcessedFile = {
      id: uuidv4(),
      originalName,
      mimeType,
      size: buffer.length,
      chunks,
      metadata: {
        userId,
        wordCount: content.split(/\s+/).length,
        charCount: content.length,
        chunkCount: chunks.length,
      },
      processedAt: new Date().toISOString(),
    };

    // Cache processed file for 24h
    await this.cache.set(`file:${file.id}`, file, { ttl: 86400 });

    this.logger.log(`File processed: ${originalName} → ${chunks.length} chunks`);
    return file;
  }

  private async extractContent(buffer: Buffer, mimeType: string, filename: string): Promise<string> {
    // Plain text / code files
    if (
      mimeType.startsWith('text/') ||
      mimeType === 'application/json' ||
      mimeType === 'application/javascript' ||
      filename.match(/\.(ts|js|py|java|go|rs|md|yml|yaml|toml|env|sh|sql)$/)
    ) {
      return buffer.toString('utf-8');
    }

    // CSV
    if (mimeType === 'text/csv' || filename.endsWith('.csv')) {
      return this.parseCsv(buffer.toString('utf-8'));
    }

    // JSON
    if (mimeType === 'application/json' || filename.endsWith('.json')) {
      try {
        const parsed = JSON.parse(buffer.toString('utf-8'));
        return JSON.stringify(parsed, null, 2);
      } catch {
        return buffer.toString('utf-8');
      }
    }

    // For binary types (PDF, DOCX) — return base info since we don't have native parsers
    return `[Binary file: ${filename} (${mimeType}, ${buffer.length} bytes) — content extraction requires additional libraries]`;
  }

  private parseCsv(content: string): string {
    const lines = content.split('\n').filter((l) => l.trim());
    if (lines.length === 0) return content;

    const headers = lines[0].split(',');
    const rows = lines.slice(1).map((line) => {
      const values = line.split(',');
      return headers.reduce(
        (obj, header, i) => ({ ...obj, [header.trim()]: values[i]?.trim() }),
        {} as Record<string, string>,
      );
    });

    return `Headers: ${headers.join(', ')}\n\nData (${rows.length} rows):\n${JSON.stringify(rows.slice(0, 50), null, 2)}`;
  }

  chunkText(text: string, chunkSize = this.CHUNK_SIZE): string[] {
    if (!text || text.length === 0) return [];

    const chunks: string[] = [];
    let start = 0;

    while (start < text.length) {
      // Try to break at a sentence boundary
      let end = Math.min(start + chunkSize, text.length);
      if (end < text.length) {
        const lastPeriod = text.lastIndexOf('.', end);
        const lastNewline = text.lastIndexOf('\n', end);
        const boundary = Math.max(lastPeriod, lastNewline);
        if (boundary > start + chunkSize / 2) {
          end = boundary + 1;
        }
      }

      chunks.push(text.slice(start, end).trim());
      start = end;
    }

    return chunks.filter((c) => c.length > 0);
  }

  async getFile(fileId: string): Promise<ProcessedFile | null> {
    return this.cache.get<ProcessedFile>(`file:${fileId}`);
  }

  async getChunksForEmbedding(fileId: string): Promise<FileChunk[]> {
    const file = await this.getFile(fileId);
    if (!file) return [];

    return file.chunks.map((content, index) => ({
      index,
      content,
      tokens: Math.ceil(content.length / 4), // ~4 chars/token estimate
    }));
  }
}
