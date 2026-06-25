import { Injectable, Logger } from '@nestjs/common';
import { v4 as uuidv4 } from 'uuid';
import { CacheService } from '../../common/redis/cache.service';
import { Task, TaskPriority, TaskStatus, QUEUE_KEYS } from './task.types';

@Injectable()
export class QueueService {
  private readonly logger = new Logger(QueueService.name);
  private readonly MAX_QUEUE_SIZE = 10_000;

  constructor(private cache: CacheService) {}

  async enqueue(
    type: string,
    payload: Record<string, any>,
    userId: string,
    priority: TaskPriority = 'normal',
    maxRetries = 3,
  ): Promise<Task> {
    const queueLen = await this.cache.llen(QUEUE_KEYS.PENDING);
    if (queueLen >= this.MAX_QUEUE_SIZE) {
      throw new Error('Task queue is full');
    }

    const task: Task = {
      id: uuidv4(),
      type,
      payload,
      userId,
      priority,
      status: 'pending',
      retries: 0,
      maxRetries,
      createdAt: new Date().toISOString(),
    };

    // Store task details
    await this.cache.set(`task:${task.id}`, task, { ttl: 86400 }); // 24h TTL

    // Add to pending queue
    await this.cache.lpush(QUEUE_KEYS.PENDING, task.id);

    this.logger.debug(`Task enqueued: ${task.id} [${type}] priority=${priority}`);
    return task;
  }

  async dequeue(): Promise<Task | null> {
    const taskId = await this.cache.rpop(QUEUE_KEYS.PENDING);
    if (!taskId) return null;

    const task = await this.cache.get<Task>(`task:${taskId}`);
    if (!task) return null;

    return task;
  }

  async updateStatus(taskId: string, status: TaskStatus, extra?: Partial<Task>): Promise<void> {
    const task = await this.cache.get<Task>(`task:${taskId}`);
    if (!task) return;

    const updated: Task = {
      ...task,
      ...extra,
      status,
      ...(status === 'running' ? { startedAt: new Date().toISOString() } : {}),
      ...(status === 'completed' || status === 'failed' ? { completedAt: new Date().toISOString() } : {}),
    };

    await this.cache.set(`task:${taskId}`, updated, { ttl: 86400 });
  }

  async getTask(taskId: string): Promise<Task | null> {
    return this.cache.get<Task>(`task:${taskId}`);
  }

  async getQueueStats(): Promise<{ pending: number; running: number }> {
    const [pending, running] = await Promise.all([
      this.cache.llen(QUEUE_KEYS.PENDING),
      this.cache.llen(QUEUE_KEYS.RUNNING),
    ]);
    return { pending, running };
  }

  async cancelTask(taskId: string): Promise<void> {
    await this.updateStatus(taskId, 'cancelled');
  }
}
