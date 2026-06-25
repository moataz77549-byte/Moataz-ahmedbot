import { Injectable, Logger } from '@nestjs/common';
import { CacheService } from '../../common/redis/cache.service';

export interface MemoryEntry {
  id: string;
  agentType: string;
  sessionId: string;
  userId: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: string;
}

@Injectable()
export class AgentMemoryService {
  private readonly logger = new Logger(AgentMemoryService.name);
  private readonly SHORT_TERM_TTL = 3600;    // 1 hour
  private readonly LONG_TERM_TTL = 86400 * 30; // 30 days
  private readonly MAX_SHORT_TERM = 50;

  constructor(private cache: CacheService) {}

  async addToShortTerm(entry: Omit<MemoryEntry, 'id' | 'timestamp'>): Promise<MemoryEntry> {
    const memory: MemoryEntry = {
      ...entry,
      id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
      timestamp: new Date().toISOString(),
    };

    const key = `memory:short:${entry.userId}:${entry.sessionId}`;
    const existing = await this.cache.get<MemoryEntry[]>(key) ?? [];

    // Keep last MAX_SHORT_TERM entries
    const updated = [...existing, memory].slice(-this.MAX_SHORT_TERM);
    await this.cache.set(key, updated, { ttl: this.SHORT_TERM_TTL });

    return memory;
  }

  async getShortTerm(userId: string, sessionId: string): Promise<MemoryEntry[]> {
    const key = `memory:short:${userId}:${sessionId}`;
    return this.cache.get<MemoryEntry[]>(key) ?? [];
  }

  async saveLongTerm(userId: string, agentType: string, summary: string): Promise<void> {
    const key = `memory:long:${userId}:${agentType}`;
    const existing = await this.cache.get<string[]>(key) ?? [];
    const updated = [...existing, summary].slice(-100); // Keep last 100 summaries
    await this.cache.set(key, updated, { ttl: this.LONG_TERM_TTL });
    this.logger.debug(`Long-term memory saved for ${userId}/${agentType}`);
  }

  async getLongTerm(userId: string, agentType: string): Promise<string[]> {
    const key = `memory:long:${userId}:${agentType}`;
    return this.cache.get<string[]>(key) ?? [];
  }

  async clearSession(userId: string, sessionId: string): Promise<void> {
    await this.cache.del(`memory:short:${userId}:${sessionId}`);
  }

  async buildContextFromMemory(userId: string, sessionId: string, agentType: string): Promise<string> {
    const [shortTerm, longTerm] = await Promise.all([
      this.getShortTerm(userId, sessionId),
      this.getLongTerm(userId, agentType),
    ]);

    const parts: string[] = [];

    if (longTerm.length > 0) {
      parts.push(`## Long-term Memory\n${longTerm.slice(-5).join('\n')}`);
    }

    if (shortTerm.length > 0) {
      const conversation = shortTerm
        .map((m) => `${m.role.toUpperCase()}: ${m.content}`)
        .join('\n');
      parts.push(`## Recent Conversation\n${conversation}`);
    }

    return parts.join('\n\n');
  }
}
