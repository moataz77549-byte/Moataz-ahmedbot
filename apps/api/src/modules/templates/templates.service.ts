import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../../common/prisma.service';
import { CacheService } from '../../common/redis/cache.service';
import { v4 as uuidv4 } from 'uuid';

export interface PromptTemplate {
  id: string;
  name: string;
  description: string;
  content: string;
  variables: string[];
  userId: string;
  isPublic: boolean;
  createdAt: string;
}

@Injectable()
export class TemplatesService {
  private readonly logger = new Logger(TemplatesService.name);

  // Built-in system templates
  private readonly builtinTemplates: Omit<PromptTemplate, 'userId' | 'createdAt'>[] = [
    {
      id: 'builtin-summarize',
      name: 'Summarize Text',
      description: 'Summarize any text concisely',
      content: 'Please summarize the following text in {{style}} style, focusing on {{focus}}:\n\n{{text}}',
      variables: ['text', 'style', 'focus'],
      isPublic: true,
    },
    {
      id: 'builtin-code-review',
      name: 'Code Review',
      description: 'Review code for quality and issues',
      content: 'Review the following {{language}} code for {{criteria}}. Provide specific feedback:\n\n```{{language}}\n{{code}}\n```',
      variables: ['language', 'code', 'criteria'],
      isPublic: true,
    },
    {
      id: 'builtin-translate',
      name: 'Translate Text',
      description: 'Translate text between languages',
      content: 'Translate the following text from {{fromLang}} to {{toLang}}. Preserve tone and formatting:\n\n{{text}}',
      variables: ['text', 'fromLang', 'toLang'],
      isPublic: true,
    },
    {
      id: 'builtin-email',
      name: 'Write Email',
      description: 'Draft a professional email',
      content: 'Write a {{tone}} professional email to {{recipient}} about {{subject}}. Key points to include: {{keyPoints}}',
      variables: ['recipient', 'subject', 'tone', 'keyPoints'],
      isPublic: true,
    },
    {
      id: 'builtin-explain',
      name: 'Explain Concept',
      description: 'Explain any concept at a given level',
      content: 'Explain {{concept}} to someone with {{level}} level knowledge. Use {{style}} examples.',
      variables: ['concept', 'level', 'style'],
      isPublic: true,
    },
  ];

  constructor(
    private prisma: PrismaService,
    private cache: CacheService,
  ) {}

  render(template: string, variables: Record<string, string>): string {
    return template.replace(/\{\{(\w+)\}\}/g, (match, key) => variables[key] ?? match);
  }

  extractVariables(template: string): string[] {
    const matches = template.matchAll(/\{\{(\w+)\}\}/g);
    return [...new Set([...matches].map((m) => m[1]))];
  }

  getBuiltinTemplates(): typeof this.builtinTemplates {
    return this.builtinTemplates;
  }

  findBuiltin(id: string) {
    return this.builtinTemplates.find((t) => t.id === id) ?? null;
  }

  async renderById(templateId: string, variables: Record<string, string>): Promise<string> {
    // Check builtins first
    const builtin = this.findBuiltin(templateId);
    if (builtin) return this.render(builtin.content, variables);

    // Check cache
    const cached = await this.cache.get<PromptTemplate>(`template:${templateId}`);
    if (cached) return this.render(cached.content, variables);

    throw new Error(`Template not found: ${templateId}`);
  }

  async create(userId: string, data: {
    name: string;
    description: string;
    content: string;
    isPublic?: boolean;
  }): Promise<PromptTemplate> {
    const id = uuidv4();
    const variables = this.extractVariables(data.content);
    const template: PromptTemplate = {
      id,
      name: data.name,
      description: data.description,
      content: data.content,
      variables,
      userId,
      isPublic: data.isPublic ?? false,
      createdAt: new Date().toISOString(),
    };

    await this.cache.set(`template:${id}`, template, { ttl: 86400 * 30 });
    return template;
  }
}
