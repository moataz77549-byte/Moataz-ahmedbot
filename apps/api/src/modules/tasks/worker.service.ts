import { Injectable, Logger, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { QueueService } from './queue.service';
import { AgentRuntimeService } from '../agents/agent-runtime.service';
import { AgentType } from '../agents/agent.types';
import { Task } from './task.types';

type TaskHandler = (task: Task) => Promise<any>;

@Injectable()
export class WorkerService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(WorkerService.name);
  private readonly WORKER_COUNT = 3;
  private readonly POLL_INTERVAL_MS = 2000;
  private handlers = new Map<string, TaskHandler>();
  private intervals: NodeJS.Timeout[] = [];
  private running = false;

  constructor(
    private queue: QueueService,
    private agentRuntime: AgentRuntimeService,
  ) {}

  onModuleInit() {
    this.registerBuiltinHandlers();
    this.startWorkers();
  }

  onModuleDestroy() {
    this.running = false;
    this.intervals.forEach(clearInterval);
    this.intervals = [];
  }

  private registerBuiltinHandlers() {
    // Agent task handler
    this.register('agent_run', async (task) => {
      const { agentType, prompt, context, userId } = task.payload;
      return this.agentRuntime.run({
        agentType: agentType as AgentType,
        userId: userId ?? task.userId,
        prompt,
        context,
        sessionId: task.id,
      });
    });

    // Generic AI completion handler
    this.register('ai_completion', async (task) => {
      return { completed: true, taskId: task.id, payload: task.payload };
    });

    // Health check handler
    this.register('health_check', async (task) => {
      return { status: 'ok', timestamp: new Date().toISOString() };
    });
  }

  register(taskType: string, handler: TaskHandler): void {
    this.handlers.set(taskType, handler);
    this.logger.log(`Handler registered for task type: ${taskType}`);
  }

  private startWorkers() {
    this.running = true;
    for (let i = 0; i < this.WORKER_COUNT; i++) {
      const interval = setInterval(() => this.processNext(i), this.POLL_INTERVAL_MS);
      this.intervals.push(interval);
    }
    this.logger.log(`${this.WORKER_COUNT} background workers started`);
  }

  private async processNext(workerId: number): Promise<void> {
    if (!this.running) return;

    const task = await this.queue.dequeue();
    if (!task) return;

    this.logger.debug(`Worker ${workerId} processing task: ${task.id} [${task.type}]`);
    await this.queue.updateStatus(task.id, 'running');

    const handler = this.handlers.get(task.type);
    if (!handler) {
      await this.queue.updateStatus(task.id, 'failed', {
        error: `No handler registered for task type: ${task.type}`,
      });
      return;
    }

    try {
      const result = await handler(task);
      await this.queue.updateStatus(task.id, 'completed', { result });
      this.logger.debug(`Task ${task.id} completed by worker ${workerId}`);
    } catch (err: any) {
      const retries = (task.retries ?? 0) + 1;
      if (retries < (task.maxRetries ?? 3)) {
        // Re-enqueue with incremented retry count
        await this.queue.updateStatus(task.id, 'pending', { retries });
        // Put back in queue
        await this.queue.enqueue(task.type, task.payload, task.userId, task.priority, task.maxRetries);
        this.logger.warn(`Task ${task.id} failed, retry ${retries}/${task.maxRetries}`);
      } else {
        await this.queue.updateStatus(task.id, 'failed', { error: err.message });
        this.logger.error(`Task ${task.id} permanently failed: ${err.message}`);
      }
    }
  }
}
