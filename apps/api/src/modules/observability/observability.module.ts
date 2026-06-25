import { Module } from '@nestjs/common';
import { ObservabilityService } from './observability.service';
import { ObservabilityController } from './observability.controller';
import { RouterModule } from '../router/router.module';
import { ErrorsModule } from '../errors/errors.module';

@Module({
  imports: [RouterModule, ErrorsModule],
  controllers: [ObservabilityController],
  providers: [ObservabilityService],
  exports: [ObservabilityService],
})
export class ObservabilityModule {}
