import { Controller, Post, Get, Body, UseGuards, Req } from '@nestjs/common';
import { AgentRuntimeService } from './agent-runtime.service';
import { AgentRegistryService } from './agent-registry.service';
import { MultiAgentService } from './multi-agent.service';
import { AgentType } from './agent.types';
import { JwtAuthGuard } from '../iam/strategies/jwt-auth.guard';

@Controller('agents')
@UseGuards(JwtAuthGuard)
export class AgentsController {
  constructor(
    private agentRuntime: AgentRuntimeService,
    private agentRegistry: AgentRegistryService,
    private multiAgent: MultiAgentService,
  ) {}

  @Get()
  listAgents() {
    return {
      success: true,
      data: this.agentRegistry.getAllAgents().map(({ type, name, description, permissions, tools }) => ({
        type, name, description, permissions, tools,
      })),
    };
  }

  @Post('run')
  async runAgent(
    @Body() body: { agent: AgentType; prompt: string; context?: string; sessionId?: string },
    @Req() req: any,
  ) {
    const result = await this.agentRuntime.run({
      agentType: body.agent,
      userId: req.user.id,
      prompt: body.prompt,
      context: body.context,
      sessionId: body.sessionId,
    });

    return { success: true, data: result };
  }

  @Post('collaborate')
  async multiAgentCollaborate(
    @Body() body: {
      pipeline: Array<{ agent: AgentType; prompt: string }>;
      passContext?: boolean;
    },
    @Req() req: any,
  ) {
    const results = await this.multiAgent.runPipeline(
      req.user.id,
      body.pipeline,
      body.passContext ?? true,
    );
    return { success: true, data: results };
  }

  @Post('task')
  async runMultiAgentTask(
    @Body() body: {
      steps: Array<{ agentType: AgentType; prompt: string; dependsOn?: string[] }>;
    },
    @Req() req: any,
  ) {
    const result = await this.multiAgent.executeTask({
      id: require('uuid').v4(),
      steps: body.steps,
      userId: req.user.id,
    });
    return { success: result.success, data: result };
  }
}
