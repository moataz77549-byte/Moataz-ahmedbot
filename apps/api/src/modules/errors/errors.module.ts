import { Module, Global } from '@nestjs/common';
import { ErrorTrackerService } from './error-tracker.service';
import { CommonModule } from '../../common/common.module';

@Global()
@Module({
  imports: [CommonModule],
  providers: [ErrorTrackerService],
  exports: [ErrorTrackerService],
})
export class ErrorsModule {}
