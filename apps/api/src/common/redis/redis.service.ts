
import { Injectable, OnModuleInit, OnModuleDestroy, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Redis from 'ioredis';

@Injectable()
export class RedisService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(RedisService.name);
  private redisClient: Redis;

  constructor(private configService: ConfigService) {}

  async onModuleInit() {
    const redisUrl = this.configService.get<string>('REDIS_URL') ?? 'redis://localhost:6379';
    this.redisClient = new Redis(redisUrl, { lazyConnect: true, enableReadyCheck: false });

    this.redisClient.on('connect', () => this.logger.log('Connected to Redis'));
    this.redisClient.on('error', (err) => this.logger.warn(`Redis error: ${err.message}`));

    try {
      await this.redisClient.connect();
    } catch {
      this.logger.warn('Redis connection failed — running without cache');
    }
  }

  getClient(): Redis {
    return this.redisClient;
  }

  async onModuleDestroy() {
    try { await this.redisClient.quit(); } catch { /* ignore */ }
  }

  // ─── String operations ────────────────────────────────────────────────────
  async get(key: string): Promise<string | null> {
    try { return await this.redisClient.get(key); } catch { return null; }
  }

  async set(key: string, value: string, ttlSeconds?: number): Promise<void> {
    try {
      if (ttlSeconds) await this.redisClient.set(key, value, 'EX', ttlSeconds);
      else await this.redisClient.set(key, value);
    } catch { /* ignore */ }
  }

  async del(key: string): Promise<void> {
    try { await this.redisClient.del(key); } catch { /* ignore */ }
  }

  async delMany(keys: string[]): Promise<void> {
    try { if (keys.length) await this.redisClient.del(...keys); } catch { /* ignore */ }
  }

  async keys(pattern: string): Promise<string[]> {
    try { return await this.redisClient.keys(pattern); } catch { return []; }
  }

  async incr(key: string, ttlSeconds?: number): Promise<number> {
    try {
      const val = await this.redisClient.incr(key);
      if (ttlSeconds && val === 1) await this.redisClient.expire(key, ttlSeconds);
      return val;
    } catch { return 0; }
  }

  async expire(key: string, ttlSeconds: number): Promise<void> {
    try { await this.redisClient.expire(key, ttlSeconds); } catch { /* ignore */ }
  }

  async ttl(key: string): Promise<number> {
    try { return await this.redisClient.ttl(key); } catch { return -2; }
  }

  // ─── List operations (for queue) ─────────────────────────────────────────
  async lpush(key: string, value: string): Promise<number> {
    try { return await this.redisClient.lpush(key, value); } catch { return 0; }
  }

  async rpop(key: string): Promise<string | null> {
    try { return await this.redisClient.rpop(key); } catch { return null; }
  }

  async llen(key: string): Promise<number> {
    try { return await this.redisClient.llen(key); } catch { return 0; }
  }

  async lrange(key: string, start: number, stop: number): Promise<string[]> {
    try { return await this.redisClient.lrange(key, start, stop); } catch { return []; }
  }

  // ─── Hash operations (for metrics) ───────────────────────────────────────
  async hset(key: string, field: string, value: string): Promise<void> {
    try { await this.redisClient.hset(key, field, value); } catch { /* ignore */ }
  }

  async hget(key: string, field: string): Promise<string | null> {
    try { return await this.redisClient.hget(key, field); } catch { return null; }
  }

  async hgetall(key: string): Promise<Record<string, string>> {
    try { return (await this.redisClient.hgetall(key)) ?? {}; } catch { return {}; }
  }

  async hincrby(key: string, field: string, increment: number): Promise<number> {
    try { return await this.redisClient.hincrby(key, field, increment); } catch { return 0; }
  }

  async hincrbyfloat(key: string, field: string, increment: number): Promise<string> {
    try { return await this.redisClient.hincrbyfloat(key, field, increment); } catch { return '0'; }
  }

  // ─── Sorted set operations ────────────────────────────────────────────────
  async zadd(key: string, score: number, member: string): Promise<void> {
    try { await this.redisClient.zadd(key, score, member); } catch { /* ignore */ }
  }

  async zrangebyscore(key: string, min: number | '-inf', max: number | '+inf'): Promise<string[]> {
    try { return await this.redisClient.zrangebyscore(key, min, max); } catch { return []; }
  }

  async zcard(key: string): Promise<number> {
    try { return await this.redisClient.zcard(key); } catch { return 0; }
  }

  // ─── Pub/Sub helpers ─────────────────────────────────────────────────────
  async publish(channel: string, message: string): Promise<void> {
    try { await this.redisClient.publish(channel, message); } catch { /* ignore */ }
  }
}

