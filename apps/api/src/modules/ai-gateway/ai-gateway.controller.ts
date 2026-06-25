
import { Controller, Post, Body, UseGuards, Req, Res, Sse } from '@nestjs/common';
import { AiGatewayService } from './ai-gateway.service';
import { ChatCompletionDto } from './dto/chat.dto';
import { JwtAuthGuard } from '../iam/strategies/jwt-auth.guard';
import { ReliabilityService } from './reliability.service';
import { TrackingService } from './tracking.service';
import { QuotaService } from './quota.service';
import { Observable, from, map } from 'rxjs';

@Controller('ai-gateway')
@UseGuards(JwtAuthGuard)
export class AiGatewayController {
  constructor(
    private aiGatewayService: AiGatewayService,
    private reliabilityService: ReliabilityService,
    private trackingService: TrackingService,
    private quotaService: QuotaService,
  ) {}

  @Post('chat')
  async chat(@Body() dto: ChatCompletionDto, @Req() req: any) {
    const userId = req.user.id;
    
    // 1. Check Quota
    await this.quotaService.checkQuota(userId);

    const startTime = Date.now();
    
    // 2. Execute with reliability logic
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

    // 3. Track Usage
    await this.trackingService.logUsage(userId, dto.provider, response, latency);
    await this.quotaService.incrementUsage(userId, response.usage.totalTokens, 0); // Cost calculation simplified

    return response;
  }

  @Sse('stream')
  streamChat(@Body() dto: ChatCompletionDto, @Req() req: any): Observable<any> {
    const userId = req.user.id;
    return from(this.aiGatewayService.streamChat(userId, dto.provider, dto)).pipe(
      map(chunk => ({ data: chunk }))
    );
  }
}
