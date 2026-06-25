import { Module } from '@nestjs/common';
import { RouterService } from './router.service';
import { HealthMonitorService } from './health-monitor.service';
import { FailoverService } from './failover.service';
import { AiGatewayModule } from '../ai-gateway/ai-gateway.module';
import { ErrorsModule } from '../errors/errors.module';

@Module({
  imports: [AiGatewayModule, ErrorsModule],
  providers: [RouterService, HealthMonitorService, FailoverService],
  exports: [RouterService, HealthMonitorService, FailoverService],
})
export class RouterModule {}
