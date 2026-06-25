
import { Test, TestingModule } from '@nestjs/testing';
import { AiGatewayService } from './ai-gateway.service';
import { VaultService } from '../vault/vault.service';
import { ProviderRegistry } from './providers/provider-registry';
import { PrismaService } from '../../common/prisma.service';

describe('AiGatewayService', () => {
  let service: AiGatewayService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AiGatewayService,
        { provide: VaultService, useValue: { getSecret: jest.fn() } },
        { provide: ProviderRegistry, useValue: { getProvider: jest.fn() } },
        { provide: PrismaService, useValue: {} },
      ],
    }).compile();

    service = module.get<AiGatewayService>(AiGatewayService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
