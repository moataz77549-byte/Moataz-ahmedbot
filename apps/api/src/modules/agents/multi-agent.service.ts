import { Injectable, Logger } from '@nestjs/common';
import { v4 as uuidv4 } from 'uuid';
import { AgentRuntimeService } from './agent-runtime.service';
import { AgentType, AgentRunOptions, AgentRunResult } from './agent.types';

export interface MultiAgentTask {
  id: string;
  steps: Array<{
    agentType: AgentType;
    prompt: string;
    dependsOn?: string[]; // step IDs this step depends on
  }>;
  userId: string;
}

export interface MultiAgentResult {
  taskId: string;
  steps: Array<{
    stepId: string;
    agentType: AgentType;
    result: AgentRunResult | null;
    error?: string;
  }>;
  totalLatency: number;
  success: boolean;
}

@Injectable()
export class MultiAgentService {
  private readonly logger = new Logger(MultiAgentService.name);

  constructor(private agentRuntime: AgentRuntimeService) {}

  /**
   * Execute multiple agents in dependency order (DAG execution).
   * Steps without dependencies run in parallel; dependent steps wait for predecessors.
   */
  async executeTask(task: MultiAgentTask): Promise<MultiAgentResult> {
    const start = Date.now();
    const results = new Map<string, AgentRunResult | null>();
    const errors = new Map<string, string>();

    // Build step map
    const stepMap = new Map(task.steps.map((s, i) => [s.agentType + '_' + i, s]));
    const stepIds = Array.from(stepMap.keys());

    // Group steps by dependency level
    const levels = this.buildExecutionLevels(task.steps);

    this.logger.log(
      `Multi-agent task ${task.userId}: ${task.steps.length} steps in ${levels.length} levels`,
    );

    for (const level of levels) {
      // Execute all steps in this level in parallel
      await Promise.allSettled(
        level.map(async ({ stepId, step }) => {
          // Build context from dependent results
          const context = (step.dependsOn ?? [])
            .map((dep) => results.get(dep)?.response ?? '')
            .filter(Boolean)
            .join('\n---\n');

          try {
            const result = await this.agentRuntime.run({
              agentType: step.agentType,
              userId: task.userId,
              prompt: step.prompt,
              context: context || undefined,
              sessionId: task.id,
            });
            results.set(stepId, result);
          } catch (err: any) {
            errors.set(stepId, err.message);
            results.set(stepId, null);
          }
        }),
      );
    }

    return {
      taskId: task.id,
      steps: levels.flat().map(({ stepId, step }) => ({
        stepId,
        agentType: step.agentType,
        result: results.get(stepId) ?? null,
        error: errors.get(stepId),
      })),
      totalLatency: Date.now() - start,
      success: errors.size === 0,
    };
  }

  private buildExecutionLevels(
    steps: MultiAgentTask['steps'],
  ): Array<Array<{ stepId: string; step: MultiAgentTask['steps'][0] }>> {
    // Simple sequential execution (can be enhanced with proper DAG topological sort)
    return steps.map((step, i) => [{ stepId: `step_${i}`, step }]);
  }

  async runPipeline(
    userId: string,
    pipeline: Array<{ agent: AgentType; prompt: string }>,
    passContext = true,
  ): Promise<AgentRunResult[]> {
    const results: AgentRunResult[] = [];

    for (const { agent, prompt } of pipeline) {
      const context = passContext && results.length > 0
        ? results.map((r) => r.response).join('\n---\n')
        : undefined;

      const result = await this.agentRuntime.run({
        agentType: agent,
        userId,
        prompt,
        context,
        sessionId: uuidv4(),
      });

      results.push(result);
    }

    return results;
  }
}
