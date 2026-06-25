import { Module } from '@nestjs/common';
import { QueueService } from './queue.service';
import { WorkerService } from './worker.service';
import { TasksController } from './tasks.controller';
import { AgentsModule } from '../agents/agents.module';

@Module({
  imports: [AgentsModule],
  controllers: [TasksController],
  providers: [QueueService, WorkerService],
  exports: [QueueService, WorkerService],
})
export class TasksModule {}
