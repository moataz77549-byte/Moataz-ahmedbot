import { Injectable, Logger } from '@nestjs/common';
import { v4 as uuidv4 } from 'uuid';
import { AgentRegistryService } from './agent-registry.service';
import { AgentRunOptions, AgentRunResult } from './agent.types';
import { ToolExecutorService } from '../tools/tool-executor.service';
import { FailoverService } from '../router/failover.service';
import { RouterService } from '../router/router.service';
import { ErrorTrackerService } from '../errors/error-tracker.service';
import { ErrorCode } from '../../common/types/api-response.types';
import { AiMessage } from '../ai-gateway/types';

@Injectable()
export class AgentRuntimeService {
  private readonly logger = new Logger(AgentRuntimeService.name);

  constructor(
    private agentRegistry: AgentRegistryService,
    private toolExecutor: ToolExecutorService,
    private failoverService: FailoverService,
    private routerService: RouterService,
    private errorTracker: ErrorTrackerService,
  ) {}

  async run(options: AgentRunOptions): Promise<AgentRunResult> {
    const start = Date.now();
    const sessionId = options.sessionId ?? uuidv4();

    const agentDef = this.agentRegistry.getAgent(options.agentType);
    this.logger.log(
      `Running agent: ${agentDef.name} | session: ${sessionId} | user: ${options.userId}`,
    );

    try {
      // Build messages array
      const messages: AiMessage[] = [
        { role: 'system', content: this.buildSystemPrompt(agentDef, options) },
        { role: 'user', content: options.prompt },
      ];

      // Execute with smart failover routing
      const result = await this.failoverService.executeWithFailover(
        options.userId,
        options.prompt,
        {
          messages,
          temperature: agentDef.temperature,
          maxTokens: agentDef.maxTokens,
          stream: false,
        },
        agentDef.preferredTaskType,
      );

      const responseText = result.response.choices[0]?.message?.content ?? '';

      // Parse and execute any tool calls in the response
      const toolCalls = await this.parseAndExecuteTools(
        responseText,
        agentDef.tools,
        options.userId,
      );

      const latency = Date.now() - start;
      const tokensUsed = result.response.usage?.totalTokens ?? 0;

      this.logger.log(
        `Agent ${agentDef.name} completed in ${latency}ms | ${tokensUsed} tokens | ${result.source}`,
      );

      return {
        agentType: options.agentType,
        sessionId,
        response: responseText,
        toolCalls,
        tokensUsed,
        cost: 0, // Cost calculated by TrackingService
        latency,
        provider: result.usedProvider,
        model: result.usedModel,
      };
    } catch (err: any) {
      await this.errorTracker.track({
        userId: options.userId,
        errorCode: ErrorCode.AGENT_EXECUTION_FAILED,
        message: `Agent ${options.agentType} failed: ${err.message}`,
        latency: Date.now() - start,
        retryable: false,
      });
      throw err;
    }
  }

  private buildSystemPrompt(
    agentDef: ReturnType<AgentRegistryService['getAgent']>,
    options: AgentRunOptions,
  ): string {
    let prompt = agentDef.systemPrompt;

    if (options.memory?.length) {
      prompt += `\n\n## Relevant Memory\n${options.memory.join('\n')}`;
    }

    if (options.context) {
      prompt += `\n\n## Context\n${options.context}`;
    }

    const toolList = agentDef.tools.join(', ');
    prompt += `\n\n## Available Tools\n${toolList}\nWhen you need to use a tool, respond with: [TOOL:tool_name] {"param": "value"}`;

    return prompt;
  }

  private async parseAndExecuteTools(
    response: string,
    allowedTools: string[],
    userId: string,
  ): Promise<Array<{ tool: string; args: any; result: any }>> {
    const toolCallPattern = /\[TOOL:(\w+)\]\s*(\{[^}]*\})/g;
    const toolCalls: Array<{ tool: string; args: any; result: any }> = [];
    let match: RegExpExecArray | null;

    while ((match = toolCallPattern.exec(response)) !== null) {
      const toolName = match[1];
      if (!allowedTools.includes(toolName)) continue;

      try {
        const args = JSON.parse(match[2]);
        const result = await this.toolExecutor.execute({ tool: toolName, args }, userId);
        toolCalls.push({ tool: toolName, args, result: result.result });
      } catch {
        // Skip malformed tool calls
      }
    }

    return toolCalls;
  }
}
