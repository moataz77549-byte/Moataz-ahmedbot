import { Injectable, OnModuleInit } from '@nestjs/common';
import { AiChatOptions, AiChatResponse, AiChatStreamChunk, AiProviderInterface, AiProviderType } from '../types';
import { ProviderRegistry } from './provider-registry';
import axios from 'axios';

@Injectable()
export class GroqProvider implements AiProviderInterface, OnModuleInit {
  type = AiProviderType.GROQ;
  private readonly baseUrl = 'https://api.groq.com/openai/v1';

  constructor(private registry: ProviderRegistry) {}

  onModuleInit() {
    this.registry.register(this.type, this);
  }

  private getHeaders() {
    return {
      'Authorization': `Bearer ${process.env.GROQ_API_KEY || ''}`,
      'Content-Type': 'application/json',
    };
  }

  async chatComplete(options: AiChatOptions): Promise<AiChatResponse> {
    const response = await axios.post(`${this.baseUrl}/chat/completions`, {
      model: options.model,
      messages: options.messages,
      temperature: options.temperature,
      max_tokens: options.maxTokens,
    }, { headers: this.getHeaders() });

    const data = response.data;
    return {
      id: data.id,
      model: data.model,
      choices: data.choices.map((c: any) => ({
        message: c.message,
        finishReason: c.finish_reason,
      })),
      usage: {
        promptTokens: data.usage?.prompt_tokens || 0,
        completionTokens: data.usage?.completion_tokens || 0,
        totalTokens: data.usage?.total_tokens || 0,
      },
    };
  }

  async *chatStream(options: AiChatOptions): AsyncIterable<AiChatStreamChunk> {
    throw new Error('Groq streaming not implemented in this version');
  }
}
