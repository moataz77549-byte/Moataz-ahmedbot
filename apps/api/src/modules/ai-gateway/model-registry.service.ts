
import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../common/prisma.service';

@Injectable()
export class ModelRegistryService {
  constructor(private prisma: PrismaService) {}

  async getModel(providerName: string, modelId: string) {
    return this.prisma.aiModel.findFirst({
      where: {
        modelId,
        provider: {
          name: providerName,
        },
      },
      include: {
        provider: true,
      },
    });
  }

  async listActiveModels() {
    return this.prisma.aiModel.findMany({
      where: { isActive: true },
      include: { provider: true },
    });
  }

  async syncModels(providerId: string, models: any[]) {
    // Logic to sync models from external providers
  }
}
