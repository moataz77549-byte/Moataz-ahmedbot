import { Module } from '@nestjs/common';
import { AgentMemoryService } from './agent-memory.service';

@Module({
  providers: [AgentMemoryService],
  exports: [AgentMemoryService],
})
export class MemoryModule {}
