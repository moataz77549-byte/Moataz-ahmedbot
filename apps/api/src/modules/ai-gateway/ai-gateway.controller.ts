
import { Controller, Post, Get, Body, UseGuards, Req, Sse } from '@nestjs/common';
import { AiGatewayService } from './ai-gateway.service';
import { ModelDiscoveryService } from './model-discovery.service';
import { ChatCompletionDto } from './dto/chat.dto';
import { JwtAuthGuard } from '../iam/strategies/jwt-auth.guard';
import { ReliabilityService } from './reliability.service';
import { TrackingService } from './tracking.service';
import { QuotaService } from './quota.service';
import { buildSuccessResponse, buildErrorResponse, ErrorCode } from '../../common/types/api-response.types';
import { Observable, from, map } from 'rxjs';

@Controller('ai-gateway')
@UseGuards(JwtAuthGuard)
export class AiGatewayController {
  constructor(
    private aiGatewayService: AiGatewayService,
    private modelDiscoveryService: ModelDiscoveryService,
    private reliabilityService: ReliabilityService,
    private trackingService: TrackingService,
    private quotaService: QuotaService,
  ) {}

  @Post('chat')
  async chat(@Body() dto: ChatCompletionDto, @Req() req: any) {
    const userId = req.user.id;
    const startTime = Date.now();

    try {
      await this.quotaService.checkQuota(userId);

      const response = await this.reliabilityService.executeWithRetry(async () => {
        if (!this.reliabilityService.checkCircuitBreaker(dto.provider)) {
          throw new Error(`Circuit breaker is open for ${dto.provider}`);
        }
        try {
          return await this.aiGatewayService.chat(userId, dto.provider, dto);
        } catch (error) {
          this.reliabilityService.recordFailure(dto.provider);
          throw error;
        }
      });

      const latency = Date.now() - startTime;
      await this.trackingService.logUsage(userId, dto.provider, response, latency);
      await this.quotaService.incrementUsage(userId, response.usage.totalTokens, 0);

      return buildSuccessResponse(response, {
        provider: dto.provider,
        model: response.model,
        source: 'live',
        latency,
        tokens: {
          prompt: response.usage.promptTokens,
          completion: response.usage.completionTokens,
          total: response.usage.totalTokens,
        },
      });
    } catch (err: any) {
      return buildErrorResponse(ErrorCode.PROVIDER_UNAVAILABLE, err.message, {
        provider: dto.provider,
        latency: Date.now() - startTime,
      });
    }
  }

  @Sse('stream')
  streamChat(@Body() dto: ChatCompletionDto, @Req() req: any): Observable<any> {
    const userId = req.user.id;
    return from(this.aiGatewayService.streamChat(userId, dto.provider, dto)).pipe(
      map(chunk => ({ data: chunk }))
    );
  }

  @Get('models')
  async listModels() {
    const models = await this.modelDiscoveryService.getModels();
    return buildSuccessResponse(models, { provider: 'system', model: 'n/a', latency: 0 });
  }

  @Get('models/refresh')
  async refreshModels() {
    await this.modelDiscoveryService.discoverAll();
    const models = await this.modelDiscoveryService.getModels();
    return buildSuccessResponse(models, { provider: 'system', model: 'n/a', latency: 0 });
  }
}

