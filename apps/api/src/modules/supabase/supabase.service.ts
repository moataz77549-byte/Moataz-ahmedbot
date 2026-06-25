import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

// Lazy import to avoid breaking the app when supabase-js isn't installed
let createClient: any;
try {
  createClient = require('@supabase/supabase-js').createClient;
} catch {
  createClient = null;
}

@Injectable()
export class SupabaseService implements OnModuleInit {
  private readonly logger = new Logger(SupabaseService.name);
  private client: any = null;

  constructor(private config: ConfigService) {}

  onModuleInit() {
    const url = this.config.get<string>('SUPABASE_URL');
    const key = this.config.get<string>('SUPABASE_SERVICE_KEY') ?? this.config.get<string>('SUPABASE_ANON_KEY');

    if (!url || !key) {
      this.logger.warn('SUPABASE_URL or SUPABASE_SERVICE_KEY not set — Supabase integration disabled');
      return;
    }

    if (!createClient) {
      this.logger.warn('@supabase/supabase-js not installed — Supabase integration disabled');
      return;
    }

    try {
      this.client = createClient(url, key);
      this.logger.log('Supabase client initialized');
    } catch (err: any) {
      this.logger.error(`Failed to initialize Supabase: ${err.message}`);
    }
  }

  isConnected(): boolean {
    return this.client !== null;
  }

  getClient() {
    return this.client;
  }

  async uploadFile(bucket: string, path: string, data: Buffer, contentType: string): Promise<string | null> {
    if (!this.client) return null;
    try {
      const { data: result, error } = await this.client.storage
        .from(bucket)
        .upload(path, data, { contentType, upsert: true });
      if (error) throw error;
      return result?.path ?? null;
    } catch (err: any) {
      this.logger.error(`Supabase upload failed: ${err.message}`);
      return null;
    }
  }

  async getPublicUrl(bucket: string, path: string): Promise<string | null> {
    if (!this.client) return null;
    const { data } = this.client.storage.from(bucket).getPublicUrl(path);
    return data?.publicUrl ?? null;
  }

  async syncUser(userId: string, email: string, metadata?: Record<string, any>): Promise<void> {
    if (!this.client) return;
    try {
      await this.client.from('users').upsert({
        id: userId,
        email,
        metadata: metadata ?? {},
        updated_at: new Date().toISOString(),
      });
    } catch (err: any) {
      this.logger.warn(`Supabase user sync failed: ${err.message}`);
    }
  }

  async query<T = any>(table: string, filters?: Record<string, any>): Promise<T[]> {
    if (!this.client) return [];
    try {
      let q = this.client.from(table).select('*');
      if (filters) {
        for (const [key, value] of Object.entries(filters)) {
          q = q.eq(key, value);
        }
      }
      const { data, error } = await q;
      if (error) throw error;
      return data ?? [];
    } catch (err: any) {
      this.logger.error(`Supabase query failed: ${err.message}`);
      return [];
    }
  }

  async insert(table: string, record: Record<string, any>): Promise<any> {
    if (!this.client) return null;
    try {
      const { data, error } = await this.client.from(table).insert(record).select().single();
      if (error) throw error;
      return data;
    } catch (err: any) {
      this.logger.error(`Supabase insert failed: ${err.message}`);
      return null;
    }
  }
}
