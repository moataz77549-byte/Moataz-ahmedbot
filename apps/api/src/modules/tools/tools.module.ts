import { Module } from '@nestjs/common';
import { ToolRegistryService } from './tool-registry.service';
import { ToolExecutorService } from './tool-executor.service';
import { ToolsController } from './tools.controller';
import { ErrorsModule } from '../errors/errors.module';

@Module({
  imports: [ErrorsModule],
  controllers: [ToolsController],
  providers: [ToolRegistryService, ToolExecutorService],
  exports: [ToolRegistryService, ToolExecutorService],
})
export class ToolsModule {}
