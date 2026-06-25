import { Injectable, Logger } from '@nestjs/common';
import { AiProviderType } from '../ai-gateway/types';

export type TaskType = 'code' | 'reasoning' | 'vision' | 'fast' | 'long' | 'general';

export interface RouteTarget {
  provider: AiProviderType;
  model: string;
  taskType: TaskType;
}

export interface FailoverChain {
  primary: RouteTarget;
  fallbacks: RouteTarget[];
}

const ROUTING_TABLE: Record<TaskType, FailoverChain> = {
  code: {
    primary: { provider: AiProviderType.ANTHROPIC, model: 'claude-3-5-sonnet-20241022', taskType: 'code' },
    fallbacks: [
      { provider: AiProviderType.OPENAI, model: 'gpt-4o', taskType: 'code' },
      { provider: AiProviderType.OPENROUTER, model: 'anthropic/claude-3-5-sonnet', taskType: 'code' },
    ],
  },
  reasoning: {
    primary: { provider: AiProviderType.OPENAI, model: 'o3', taskType: 'reasoning' },
    fallbacks: [
      { provider: AiProviderType.OPENAI, model: 'o1', taskType: 'reasoning' },
      { provider: AiProviderType.ANTHROPIC, model: 'claude-3-5-sonnet-20241022', taskType: 'reasoning' },
    ],
  },
  vision: {
    primary: { provider: AiProviderType.OPENAI, model: 'gpt-4o', taskType: 'vision' },
    fallbacks: [
      { provider: AiProviderType.GEMINI, model: 'gemini-2.0-flash', taskType: 'vision' },
      { provider: AiProviderType.ANTHROPIC, model: 'claude-3-5-sonnet-20241022', taskType: 'vision' },
    ],
  },
  fast: {
    primary: { provider: AiProviderType.GEMINI, model: 'gemini-2.0-flash', taskType: 'fast' },
    fallbacks: [
      { provider: AiProviderType.GROQ, model: 'llama-3.3-70b-versatile', taskType: 'fast' },
      { provider: AiProviderType.OPENAI, model: 'gpt-4o-mini', taskType: 'fast' },
    ],
  },
  long: {
    primary: { provider: AiProviderType.GEMINI, model: 'gemini-2.5-pro', taskType: 'long' },
    fallbacks: [
      { provider: AiProviderType.ANTHROPIC, model: 'claude-3-5-sonnet-20241022', taskType: 'long' },
      { provider: AiProviderType.OPENAI, model: 'gpt-4o', taskType: 'long' },
    ],
  },
  general: {
    primary: { provider: AiProviderType.OPENAI, model: 'gpt-4o', taskType: 'general' },
    fallbacks: [
      { provider: AiProviderType.ANTHROPIC, model: 'claude-3-5-sonnet-20241022', taskType: 'general' },
      { provider: AiProviderType.GEMINI, model: 'gemini-2.0-flash', taskType: 'general' },
    ],
  },
};

@Injectable()
export class RouterService {
  private readonly logger = new Logger(RouterService.name);

  detectTaskType(prompt: string, hint?: TaskType): TaskType {
    if (hint) return hint;
    const lower = prompt.toLowerCase();
    if (/\b(code|function|class|bug|debug|refactor|typescript|javascript|python)\b/.test(lower)) return 'code';
    if (/\b(reason|analyze|think|step.by.step|problem|logic|math|solve)\b/.test(lower)) return 'reasoning';
    if (/\b(image|photo|picture|screenshot|vision|see|look at|describe this)\b/.test(lower)) return 'vision';
    if (/\b(quick|fast|brief|short|summary|tldr)\b/.test(lower)) return 'fast';
    if (prompt.length > 3000) return 'long';
    return 'general';
  }

  getRoute(taskType: TaskType): FailoverChain {
    return ROUTING_TABLE[taskType] ?? ROUTING_TABLE.general;
  }

  selectRoute(prompt: string, hint?: TaskType): { taskType: TaskType; chain: FailoverChain } {
    const taskType = this.detectTaskType(prompt, hint);
    const chain = this.getRoute(taskType);
    this.logger.debug(`Routing task '${taskType}' → ${chain.primary.provider}/${chain.primary.model}`);
    return { taskType, chain };
  }

  getAllRoutes(): Record<TaskType, FailoverChain> {
    return ROUTING_TABLE;
  }
}
