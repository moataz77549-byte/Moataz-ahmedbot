import { Module } from '@nestjs/common';
import { AgentRuntimeService } from './agent-runtime.service';
import { AgentRegistryService } from './agent-registry.service';
import { MultiAgentService } from './multi-agent.service';
import { AgentsController } from './agents.controller';
import { RouterModule } from '../router/router.module';
import { ToolsModule } from '../tools/tools.module';
import { ErrorsModule } from '../errors/errors.module';

@Module({
  imports: [RouterModule, ToolsModule, ErrorsModule],
  controllers: [AgentsController],
  providers: [AgentRuntimeService, AgentRegistryService, MultiAgentService],
  exports: [AgentRuntimeService, AgentRegistryService, MultiAgentService],
})
export class AgentsModule {}
