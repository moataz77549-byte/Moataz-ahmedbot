import { Controller, Get, Query, UseGuards, Req } from '@nestjs/common';
import { AnalyticsService } from './analytics.service';
import { CostTrackerService } from './cost-tracker.service';
import { JwtAuthGuard } from '../iam/strategies/jwt-auth.guard';

@Controller('analytics')
@UseGuards(JwtAuthGuard)
export class AnalyticsController {
  constructor(
    private analyticsService: AnalyticsService,
    private costTracker: CostTrackerService,
  ) {}

  @Get('usage')
  async getUsage(@Req() req: any) {
    const data = await this.analyticsService.getUserAnalytics(req.user.id);
    return { success: true, data };
  }

  @Get('summary')
  async getSummary() {
    const data = await this.analyticsService.getUsageSummary();
    return { success: true, data };
  }

  @Get('cost')
  async getCost(@Req() req: any, @Query('period') period: 'daily' | 'monthly' = 'daily') {
    const userCost = await this.costTracker.getUserCost(req.user.id, period);
    const globalCost = await this.costTracker.getGlobalDailyCost();
    const providerBreakdown = await this.costTracker.getProviderCostBreakdown();
    return {
      success: true,
      data: { userCost, globalCost, providerBreakdown, period },
    };
  }

  @Get('models/pricing')
  getModelPricing() {
    return { success: true, data: this.costTracker.getModelPricing() };
  }

  @Get('daily')
  async getDailyMetrics(@Query('date') date?: string) {
    const data = await this.analyticsService.getDailyMetrics(date);
    return { success: true, data };
  }
}
