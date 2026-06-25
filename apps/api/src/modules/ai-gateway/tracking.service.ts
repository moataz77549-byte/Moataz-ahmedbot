
import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../common/prisma.service';
import { AiChatResponse, AiProviderType } from './types';

@Injectable()
export class TrackingService {
  constructor(private prisma: PrismaService) {}

  async logUsage(userId: string, providerType: AiProviderType, response: AiChatResponse, latency: number) {
    const provider = await this.prisma.aiProvider.findUnique({ where: { name: providerType } });
    const model = await this.prisma.aiModel.findFirst({ 
      where: { 
        modelId: response.model,
        providerId: provider?.id 
      } 
    });

    if (!provider || !model) return;

    const cost = this.calculateCost(model, response.usage);

    return this.prisma.aiUsageLog.create({
      data: {
        userId,
        providerId: provider.id,
        modelId: model.id,
        promptTokens: response.usage.promptTokens,
        completionTokens: response.usage.completionTokens,
        totalTokens: response.usage.totalTokens,
        cost,
        latency,
        status: 'success',
      },
    });
  }

  private calculateCost(model: any, usage: any): number {
    const inputCost = (usage.promptTokens / 1000) * Number(model.inputPrice);
    const outputCost = (usage.completionTokens / 1000) * Number(model.outputPrice);
    return inputCost + outputCost;
  }

  async getUserUsage(userId: string, period: 'daily' | 'monthly') {
    // Logic to aggregate usage
  }
}
