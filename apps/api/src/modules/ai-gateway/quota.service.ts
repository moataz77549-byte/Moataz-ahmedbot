
import { Injectable, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../../common/prisma.service';

@Injectable()
export class QuotaService {
  constructor(private prisma: PrismaService) {}

  async checkQuota(userId: string) {
    const quotas = await this.prisma.aiQuota.findMany({
      where: { userId },
    });

    for (const quota of quotas) {
      if (Number(quota.currentValue) >= Number(quota.limitValue)) {
        throw new ForbiddenException(`AI Quota exceeded for ${quota.limitType} (${quota.period})`);
      }
    }
  }

  async incrementUsage(userId: string, tokens: number, cost: number) {
    // Logic to increment current values in quotas
    // This should handle different limit types (tokens, cost)
  }
}
