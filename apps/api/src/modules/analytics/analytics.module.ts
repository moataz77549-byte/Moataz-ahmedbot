import { Module } from '@nestjs/common';
import { AnalyticsService } from './analytics.service';
import { AnalyticsController } from './analytics.controller';
import { CostTrackerService } from './cost-tracker.service';
import { CommonModule } from '../../common/common.module';

@Module({
  imports: [CommonModule],
  controllers: [AnalyticsController],
  providers: [AnalyticsService, CostTrackerService],
  exports: [AnalyticsService, CostTrackerService],
})
export class AnalyticsModule {}
