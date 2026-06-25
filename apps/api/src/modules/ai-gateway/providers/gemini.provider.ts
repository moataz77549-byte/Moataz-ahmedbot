
import { Injectable, OnModuleInit } from '@nestjs/common';
import { AiChatOptions, AiChatResponse, AiChatStreamChunk, AiProviderInterface, AiProviderType } from '../types';
import { ProviderRegistry } from './provider-registry';
import axios from 'axios';

@Injectable()
export class GeminiProvider implements AiProviderInterface, OnModuleInit {
  type = AiProviderType.GEMINI;
  private readonly baseUrl = 'https://generativelanguage.googleapis.com/v1beta';

  constructor(private registry: ProviderRegistry) {}

  onModuleInit() {
    this.registry.register(this.type, this);
  }

  async chatComplete(options: AiChatOptions): Promise<AiChatResponse> {
    const apiKey = process.env.GEMINI_API_KEY;
    const response = await axios.post(
      `${this.baseUrl}/models/${options.model}:generateContent?key=${apiKey}`,
      {
        contents: options.messages.map(m => ({
          role: m.role === 'assistant' ? 'model' : 'user',
          parts: [{ text: m.content }]
        })),
        generationConfig: {
          temperature: options.temperature,
          maxOutputTokens: options.maxTokens,
        }
      }
    );

    const data = response.data;
    const text = data.candidates[0].content.parts[0].text;
    
    // Gemini doesn't always return exact token counts in the same way, 
    // we'll use estimates or provided metadata
    return {
      id: `gemini-${Date.now()}`,
      model: options.model,
      choices: [{
        message: { role: 'assistant', content: text },
        finishReason: data.candidates[0].finishReason,
      }],
      usage: {
        promptTokens: 0, // Should be calculated or extracted
        completionTokens: 0,
        totalTokens: 0,
      },
    };
  }

  async *chatStream(options: AiChatOptions): AsyncIterable<AiChatStreamChunk> {
    // Gemini streaming implementation
    throw new Error('Gemini streaming not implemented in this version');
  }
}
