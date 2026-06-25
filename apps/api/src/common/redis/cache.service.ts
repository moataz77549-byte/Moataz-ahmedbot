import { Injectable, Logger } from '@nestjs/common';
import { RedisService } from './redis.service';

export interface CacheOptions {
  ttl?: number; // seconds
  prefix?: string;
}

@Injectable()
export class CacheService {
  private readonly logger = new Logger(CacheService.name);
  private readonly DEFAULT_TTL = 300; // 5 minutes

  constructor(private redisService: RedisService) {}

  private buildKey(key: string, prefix?: string): string {
    return prefix ? `${prefix}:${key}` : key;
  }

  async get<T>(key: string, opts?: CacheOptions): Promise<T | null> {
    try {
      const fullKey = this.buildKey(key, opts?.prefix);
      const raw = await this.redisService.get(fullKey);
      if (!raw) return null;
      return JSON.parse(raw) as T;
    } catch (err) {
      this.logger.warn(`Cache GET error for key ${key}: ${err}`);
      return null;
    }
  }

  async set<T>(key: string, value: T, opts?: CacheOptions): Promise<void> {
    try {
      const fullKey = this.buildKey(key, opts?.prefix);
      const ttl = opts?.ttl ?? this.DEFAULT_TTL;
      await this.redisService.set(fullKey, JSON.stringify(value), ttl);
    } catch (err) {
      this.logger.warn(`Cache SET error for key ${key}: ${err}`);
    }
  }

  async del(key: string, opts?: CacheOptions): Promise<void> {
    try {
      const fullKey = this.buildKey(key, opts?.prefix);
      await this.redisService.del(fullKey);
    } catch (err) {
      this.logger.warn(`Cache DEL error for key ${key}: ${err}`);
    }
  }

  async expire(key: string, ttlSeconds: number): Promise<void> {
    try {
      await this.redisService.expire(key, ttlSeconds);
    } catch (err) {
      this.logger.warn(`Cache EXPIRE error for key ${key}: ${err}`);
    }
  }

  async getOrSet<T>(
    key: string,
    factory: () => Promise<T>,
    opts?: CacheOptions,
  ): Promise<T> {
    const cached = await this.get<T>(key, opts);
    if (cached !== null) return cached;
    const value = await factory();
    await this.set(key, value, opts);
    return value;
  }

  async invalidatePrefix(prefix: string): Promise<void> {
    try {
      const keys = await this.redisService.keys(`${prefix}:*`);
      if (keys.length > 0) {
        await this.redisService.delMany(keys);
      }
    } catch (err) {
      this.logger.warn(`Cache invalidate prefix error for ${prefix}: ${err}`);
    }
  }

  // Atomic increment with expiry (for rate limiting / token counting)
  async increment(key: string, ttl = 60): Promise<number> {
    try {
      return await this.redisService.incr(key, ttl);
    } catch {
      return 0;
    }
  }

  // List operations for queue
  async lpush(key: string, value: string): Promise<number> {
    return this.redisService.lpush(key, value);
  }

  async rpop(key: string): Promise<string | null> {
    return this.redisService.rpop(key);
  }

  async llen(key: string): Promise<number> {
    return this.redisService.llen(key);
  }

  async lrange(key: string, start: number, stop: number): Promise<string[]> {
    return this.redisService.lrange(key, start, stop);
  }

  // Hash operations for metrics
  async hset(key: string, field: string, value: string): Promise<void> {
    await this.redisService.hset(key, field, value);
  }

  async hget(key: string, field: string): Promise<string | null> {
    return this.redisService.hget(key, field);
  }

  async hgetall(key: string): Promise<Record<string, string>> {
    return this.redisService.hgetall(key);
  }

  async hincrby(key: string, field: string, increment: number): Promise<number> {
    return this.redisService.hincrby(key, field, increment);
  }

  async hincrbyfloat(key: string, field: string, increment: number): Promise<string> {
    return this.redisService.hincrbyfloat(key, field, increment);
  }

  // Sorted set operations for leaderboards
  async zadd(key: string, score: number, member: string): Promise<void> {
    await this.redisService.zadd(key, score, member);
  }

  async zrangebyscore(key: string, min: number, max: number): Promise<string[]> {
    return this.redisService.zrangebyscore(key, min, max);
  }
}
