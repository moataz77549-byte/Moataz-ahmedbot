import { Controller, Get, UseGuards } from '@nestjs/common';
import { ObservabilityService } from './observability.service';
import { JwtAuthGuard } from '../iam/strategies/jwt-auth.guard';

@Controller('observability')
@UseGuards(JwtAuthGuard)
export class ObservabilityController {
  constructor(private observabilityService: ObservabilityService) {}

  @Get('metrics')
  async getMetrics() {
    const data = await this.observabilityService.getMetrics();
    return { success: true, data };
  }

  @Get('health')
  async getHealth() {
    const metrics = await this.observabilityService.getMetrics();
    return {
      success: true,
      data: {
        status: 'operational',
        providers: metrics.providers,
        queue: metrics.queue,
        timestamp: metrics.timestamp,
      },
    };
  }
}
