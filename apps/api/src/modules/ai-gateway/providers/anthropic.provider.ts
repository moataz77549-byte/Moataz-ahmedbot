import { Injectable, OnModuleInit } from '@nestjs/common';
import { AiChatOptions, AiChatResponse, AiChatStreamChunk, AiProviderInterface, AiProviderType } from '../types';
import { ProviderRegistry } from './provider-registry';
import axios from 'axios';

@Injectable()
export class AnthropicProvider implements AiProviderInterface, OnModuleInit {
  type = AiProviderType.ANTHROPIC;
  private readonly baseUrl = 'https://api.anthropic.com/v1';

  constructor(private registry: ProviderRegistry) {}

  onModuleInit() {
    this.registry.register(this.type, this);
  }

  private getHeaders() {
    return {
      'x-api-key': process.env.ANTHROPIC_API_KEY || '',
      'anthropic-version': '2023-06-01',
      'Content-Type': 'application/json',
    };
  }

  async chatComplete(options: AiChatOptions): Promise<AiChatResponse> {
    const systemMessage = options.messages.find(m => m.role === 'system')?.content;
    const userMessages = options.messages.filter(m => m.role !== 'system');

    const response = await axios.post(`${this.baseUrl}/messages`, {
      model: options.model,
      messages: userMessages.map(m => ({
        role: m.role,
        content: m.content,
      })),
      system: systemMessage,
      temperature: options.temperature,
      max_tokens: options.maxTokens || 1024,
    }, { headers: this.getHeaders() });

    const data = response.data;
    const text = data.content[0]?.text || '';
    
    return {
      id: data.id,
      model: data.model,
      choices: [{
        message: { role: 'assistant', content: text },
        finishReason: data.stop_reason || 'stop',
      }],
      usage: {
        promptTokens: data.usage?.input_tokens || 0,
        completionTokens: data.usage?.output_tokens || 0,
        totalTokens: (data.usage?.input_tokens || 0) + (data.usage?.output_tokens || 0),
      },
    };
  }

  async *chatStream(options: AiChatOptions): AsyncIterable<AiChatStreamChunk> {
    throw new Error('Anthropic streaming not implemented in this version');
  }
}
