export type AgentType =
  | 'research'
  | 'coding'
  | 'writing'
  | 'vision'
  | 'file'
  | 'automation'
  | 'telegram';

export type AgentPermission =
  | 'read:web'
  | 'exec:sandbox'
  | 'write:docs'
  | 'read:images'
  | 'read:files'
  | 'write:files'
  | 'exec:http'
  | 'integration:telegram'
  | 'read:memory'
  | 'write:memory';

export interface AgentDefinition {
  type: AgentType;
  name: string;
  description: string;
  systemPrompt: string;
  preferredTaskType: 'code' | 'reasoning' | 'vision' | 'fast' | 'long' | 'general';
  permissions: AgentPermission[];
  tools: string[];
  maxTokens: number;
  temperature: number;
}

export interface AgentRunOptions {
  agentType: AgentType;
  userId: string;
  prompt: string;
  context?: string;
  memory?: string[];
  files?: string[];
  sessionId?: string;
  stream?: boolean;
}

export interface AgentRunResult {
  agentType: AgentType;
  sessionId: string;
  response: string;
  toolCalls: Array<{ tool: string; args: any; result: any }>;
  tokensUsed: number;
  cost: number;
  latency: number;
  provider: string;
  model: string;
}

export const AGENT_DEFINITIONS: Record<AgentType, AgentDefinition> = {
  research: {
    type: 'research',
    name: 'Research Agent',
    description: 'Searches the web, synthesizes information, and produces cited summaries',
    systemPrompt: `You are an expert research agent. Your job is to:
1. Search for information using the web_search tool
2. Synthesize findings from multiple sources
3. Provide clear, structured summaries with citations
4. Always verify facts before presenting them
Be thorough, accurate, and always cite your sources.`,
    preferredTaskType: 'reasoning',
    permissions: ['read:web', 'read:memory', 'write:memory'],
    tools: ['web_search', 'text_stats', 'datetime'],
    maxTokens: 4096,
    temperature: 0.3,
  },
  coding: {
    type: 'coding',
    name: 'Coding Agent',
    description: 'Writes, reviews, debugs, and explains code across all languages',
    systemPrompt: `You are an expert software engineering agent. Your capabilities:
1. Write clean, efficient, well-documented code
2. Debug and fix errors with clear explanations
3. Review code for security, performance, and best practices
4. Explain complex technical concepts clearly
Always provide working code with comments and handle edge cases.`,
    preferredTaskType: 'code',
    permissions: ['exec:sandbox', 'read:files', 'write:files', 'read:memory'],
    tools: ['calculator', 'json_format', 'text_stats'],
    maxTokens: 8192,
    temperature: 0.1,
  },
  writing: {
    type: 'writing',
    name: 'Writing Agent',
    description: 'Creates, edits, and improves written content in any style',
    systemPrompt: `You are a professional writing and content creation agent. You excel at:
1. Creating compelling, well-structured content
2. Adapting tone and style to the target audience
3. Editing and improving existing text
4. Generating creative and persuasive copy
Always produce polished, error-free content that matches the requested style.`,
    preferredTaskType: 'general',
    permissions: ['write:docs', 'read:memory', 'write:memory'],
    tools: ['text_stats', 'datetime'],
    maxTokens: 4096,
    temperature: 0.7,
  },
  vision: {
    type: 'vision',
    name: 'Vision Agent',
    description: 'Analyzes images, screenshots, diagrams, and visual content',
    systemPrompt: `You are an expert visual analysis agent. Your capabilities:
1. Analyze and describe images in detail
2. Extract text from images (OCR)
3. Identify objects, scenes, and patterns
4. Provide actionable insights from visual data
Be precise, detailed, and structured in your visual analysis.`,
    preferredTaskType: 'vision',
    permissions: ['read:images', 'read:memory'],
    tools: ['text_stats'],
    maxTokens: 2048,
    temperature: 0.2,
  },
  file: {
    type: 'file',
    name: 'File Agent',
    description: 'Reads, processes, parses, and transforms files of all types',
    systemPrompt: `You are a file processing and data extraction agent. You can:
1. Parse and extract data from various file formats
2. Transform and clean structured data
3. Generate reports and summaries from file content
4. Convert between formats
Always validate data integrity and handle encoding issues gracefully.`,
    preferredTaskType: 'general',
    permissions: ['read:files', 'write:files', 'read:memory'],
    tools: ['json_format', 'text_stats', 'calculator'],
    maxTokens: 4096,
    temperature: 0.1,
  },
  automation: {
    type: 'automation',
    name: 'Automation Agent',
    description: 'Automates workflows, makes API calls, and orchestrates multi-step processes',
    systemPrompt: `You are an automation and workflow orchestration agent. Your capabilities:
1. Make HTTP requests to external APIs
2. Chain multiple steps into automated workflows
3. Handle webhooks and triggers
4. Monitor and report on automation status
Always validate inputs, handle errors gracefully, and log all actions.`,
    preferredTaskType: 'fast',
    permissions: ['exec:http', 'read:memory', 'write:memory'],
    tools: ['http_request', 'datetime', 'json_format', 'calculator'],
    maxTokens: 2048,
    temperature: 0.1,
  },
  telegram: {
    type: 'telegram',
    name: 'Telegram Agent',
    description: 'Handles Telegram bot interactions and messaging workflows',
    systemPrompt: `You are a Telegram bot agent. You handle:
1. Responding to user messages in a conversational, friendly manner
2. Processing commands and inline queries
3. Sending formatted messages, media, and keyboards
4. Managing conversation state and context
Keep responses concise, friendly, and mobile-optimized.`,
    preferredTaskType: 'fast',
    permissions: ['integration:telegram', 'read:memory', 'write:memory'],
    tools: ['web_search', 'datetime', 'calculator'],
    maxTokens: 1024,
    temperature: 0.6,
  },
};
