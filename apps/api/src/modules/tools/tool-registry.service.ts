import { Injectable, Logger } from '@nestjs/common';
import axios from 'axios';

export interface ToolDefinition {
  name: string;
  description: string;
  parameters: Record<string, any>; // JSON Schema
  execute: (args: Record<string, any>) => Promise<any>;
}

export interface ToolCall {
  tool: string;
  args: Record<string, any>;
}

export interface ToolResult {
  tool: string;
  success: boolean;
  result?: any;
  error?: string;
  latency: number;
}

@Injectable()
export class ToolRegistryService {
  private readonly logger = new Logger(ToolRegistryService.name);
  private tools = new Map<string, ToolDefinition>();

  constructor() {
    this.registerBuiltinTools();
  }

  private registerBuiltinTools() {
    // Web search tool
    this.register({
      name: 'web_search',
      description: 'Search the web for current information',
      parameters: {
        type: 'object',
        properties: {
          query: { type: 'string', description: 'Search query' },
          maxResults: { type: 'number', description: 'Max results to return', default: 5 },
        },
        required: ['query'],
      },
      execute: async (args) => {
        // Uses DuckDuckGo instant answers API (no key needed)
        const response = await axios.get(`https://api.duckduckgo.com/`, {
          params: { q: args.query, format: 'json', no_html: 1 },
          timeout: 8000,
        });
        return {
          query: args.query,
          abstract: response.data.Abstract,
          abstractSource: response.data.AbstractSource,
          relatedTopics: response.data.RelatedTopics?.slice(0, args.maxResults ?? 5),
        };
      },
    });

    // Calculator tool
    this.register({
      name: 'calculator',
      description: 'Evaluate a mathematical expression',
      parameters: {
        type: 'object',
        properties: {
          expression: { type: 'string', description: 'Math expression to evaluate, e.g. (2+3)*4' },
        },
        required: ['expression'],
      },
      execute: async (args) => {
        // Safe evaluation using Function with restricted scope
        try {
          const sanitized = args.expression.replace(/[^0-9+\-*/().% ]/g, '');
          // eslint-disable-next-line no-new-func
          const result = new Function(`"use strict"; return (${sanitized})`)();
          return { expression: args.expression, result };
        } catch {
          throw new Error(`Invalid expression: ${args.expression}`);
        }
      },
    });

    // Datetime tool
    this.register({
      name: 'datetime',
      description: 'Get the current date and time in various formats',
      parameters: {
        type: 'object',
        properties: {
          timezone: { type: 'string', description: 'IANA timezone string', default: 'UTC' },
          format: { type: 'string', enum: ['iso', 'unix', 'human'], default: 'iso' },
        },
      },
      execute: async (args) => {
        const now = new Date();
        return {
          iso: now.toISOString(),
          unix: Math.floor(now.getTime() / 1000),
          human: now.toLocaleString('en-US', { timeZone: args.timezone ?? 'UTC' }),
          timezone: args.timezone ?? 'UTC',
        };
      },
    });

    // HTTP request tool
    this.register({
      name: 'http_request',
      description: 'Make an HTTP request to a URL',
      parameters: {
        type: 'object',
        properties: {
          url: { type: 'string', description: 'URL to request' },
          method: { type: 'string', enum: ['GET', 'POST', 'PUT', 'DELETE'], default: 'GET' },
          headers: { type: 'object', description: 'Request headers' },
          body: { type: 'object', description: 'Request body (for POST/PUT)' },
        },
        required: ['url'],
      },
      execute: async (args) => {
        const response = await axios.request({
          url: args.url,
          method: args.method ?? 'GET',
          headers: args.headers,
          data: args.body,
          timeout: 10000,
        });
        return {
          status: response.status,
          headers: response.headers,
          data: response.data,
        };
      },
    });

    // JSON formatter tool
    this.register({
      name: 'json_format',
      description: 'Parse, validate, and format JSON data',
      parameters: {
        type: 'object',
        properties: {
          input: { type: 'string', description: 'JSON string to parse and format' },
          indent: { type: 'number', default: 2 },
        },
        required: ['input'],
      },
      execute: async (args) => {
        const parsed = JSON.parse(args.input);
        return {
          valid: true,
          formatted: JSON.stringify(parsed, null, args.indent ?? 2),
          keys: Object.keys(parsed),
        };
      },
    });

    // Text stats tool
    this.register({
      name: 'text_stats',
      description: 'Analyze text for word count, character count, reading time',
      parameters: {
        type: 'object',
        properties: {
          text: { type: 'string', description: 'Text to analyze' },
        },
        required: ['text'],
      },
      execute: async (args) => {
        const words = args.text.trim().split(/\s+/).filter(Boolean);
        const sentences = args.text.split(/[.!?]+/).filter(Boolean);
        const readingTimeMinutes = Math.ceil(words.length / 200);
        return {
          characters: args.text.length,
          words: words.length,
          sentences: sentences.length,
          paragraphs: args.text.split(/\n\s*\n/).length,
          estimatedReadingTimeMinutes: readingTimeMinutes,
        };
      },
    });
  }

  register(tool: ToolDefinition): void {
    this.tools.set(tool.name, tool);
    this.logger.debug(`Tool registered: ${tool.name}`);
  }

  get(name: string): ToolDefinition | undefined {
    return this.tools.get(name);
  }

  getAll(): ToolDefinition[] {
    return Array.from(this.tools.values());
  }

  getAllSchemas(): Array<{ name: string; description: string; parameters: any }> {
    return this.getAll().map(({ name, description, parameters }) => ({
      name,
      description,
      parameters,
    }));
  }

  has(name: string): boolean {
    return this.tools.has(name);
  }
}
