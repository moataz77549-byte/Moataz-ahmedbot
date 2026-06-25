import { Controller, Post, Get, Param, Body, UseGuards, Req } from '@nestjs/common';
import { QueueService } from './queue.service';
import { JwtAuthGuard } from '../iam/strategies/jwt-auth.guard';
import { TaskPriority } from './task.types';

@Controller('tasks')
@UseGuards(JwtAuthGuard)
export class TasksController {
  constructor(private queue: QueueService) {}

  @Post()
  async enqueue(
    @Body() body: { type: string; payload: any; priority?: TaskPriority; maxRetries?: number },
    @Req() req: any,
  ) {
    const task = await this.queue.enqueue(
      body.type,
      body.payload ?? {},
      req.user.id,
      body.priority ?? 'normal',
      body.maxRetries ?? 3,
    );
    return { success: true, data: task };
  }

  @Get(':id')
  async getTask(@Param('id') id: string) {
    const task = await this.queue.getTask(id);
    if (!task) return { success: false, error: 'Task not found' };
    return { success: true, data: task };
  }

  @Post(':id/cancel')
  async cancelTask(@Param('id') id: string) {
    await this.queue.cancelTask(id);
    return { success: true };
  }

  @Get('queue/stats')
  async getStats() {
    const stats = await this.queue.getQueueStats();
    return { success: true, data: stats };
  }
}
