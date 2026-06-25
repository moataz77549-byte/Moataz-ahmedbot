
export enum AiProviderType {
  OPENAI = 'openai',
  GEMINI = 'gemini',
  OPENROUTER = 'openrouter',
  NVIDIA = 'nvidia',
  ANTHROPIC = 'anthropic',
  GROQ = 'groq',
  DEEPSEEK = 'deepseek',
  HUGGINGFACE = 'huggingface',
}

export interface AiMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export interface AiChatOptions {
  model: string;
  messages: AiMessage[];
  temperature?: number;
  maxTokens?: number;
  stream?: boolean;
  topP?: number;
  frequencyPenalty?: number;
  presencePenalty?: number;
}

export interface AiUsage {
  promptTokens: number;
  completionTokens: number;
  totalTokens: number;
}

export interface AiChatResponse {
  id: string;
  model: string;
  choices: {
    message: AiMessage;
    finishReason: string;
  }[];
  usage: AiUsage;
}

export interface AiChatStreamChunk {
  id: string;
  model: string;
  choices: {
    delta: Partial<AiMessage>;
    finishReason: string | null;
  }[];
}

export interface AiProviderInterface {
  type: AiProviderType;
  chatComplete(options: AiChatOptions): Promise<AiChatResponse>;
  chatStream(options: AiChatOptions): AsyncIterable<AiChatStreamChunk>;
}
