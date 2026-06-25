
import { Injectable, OnModuleInit } from '@nestjs/common';
import { AiChatOptions, AiChatResponse, AiChatStreamChunk, AiProviderInterface, AiProviderType } from '../types';
import { ProviderRegistry } from './provider-registry';
import axios from 'axios';

@Injectable()
export class OpenAiProvider implements AiProviderInterface, OnModuleInit {
  type = AiProviderType.OPENAI;
  private readonly baseUrl = 'https://api.openai.com/v1';

  constructor(private registry: ProviderRegistry) {}

  onModuleInit() {
    this.registry.register(this.type, this);
  }

  private getHeaders() {
    return {
      'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`,
      'Content-Type': 'application/json',
    };
  }

  async chatComplete(options: AiChatOptions): Promise<AiChatResponse> {
    const response = await axios.post(`${this.baseUrl}/chat/completions`, {
      model: options.model,
      messages: options.messages,
      temperature: options.temperature,
      max_tokens: options.maxTokens,
      stream: false,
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
        promptTokens: data.usage.prompt_tokens,
        completionTokens: data.usage.completion_tokens,
        totalTokens: data.usage.total_tokens,
      },
    };
  }

  async *chatStream(options: AiChatOptions): AsyncIterable<AiChatStreamChunk> {
    const response = await axios.post(`${this.baseUrl}/chat/completions`, {
      model: options.model,
      messages: options.messages,
      temperature: options.temperature,
      max_tokens: options.maxTokens,
      stream: true,
    }, { 
      headers: this.getHeaders(),
      responseType: 'stream'
    });

    // Simple stream parsing logic (abbreviated for brevity)
    // In production, use a proper SSE parser
    for await (const chunk of response.data) {
      const lines = chunk.toString().split('\n').filter((l: string) => l.trim() !== '');
      for (const line of lines) {
        if (line.startsWith('data: ')) {
          const content = line.replace('data: ', '');
          if (content === '[DONE]') return;
          const parsed = JSON.parse(content);
          yield {
            id: parsed.id,
            model: parsed.model,
            choices: parsed.choices.map((c: any) => ({
              delta: c.delta,
              finishReason: c.finish_reason,
            })),
          };
        }
      }
    }
  }
}
