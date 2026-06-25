import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
  Logger,
} from '@nestjs/common';
import { Observable, throwError } from 'rxjs';
import { map, catchError, tap } from 'rxjs/operators';
import { buildSuccessResponse, ApiResponse } from '../types/api-response.types';

@Injectable()
export class ResponseEnvelopeInterceptor implements NestInterceptor {
  private readonly logger = new Logger(ResponseEnvelopeInterceptor.name);

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const start = Date.now();
    const req = context.switchToHttp().getRequest();

    return next.handle().pipe(
      map((data) => {
        // If response is already in envelope format, return as-is
        if (data && typeof data === 'object' && 'success' in data && 'provider' in data) {
          return data;
        }

        // Wrap plain responses
        const latency = Date.now() - start;
        return buildSuccessResponse(data, {
          provider: 'system',
          model: 'n/a',
          source: 'live',
          latency,
        });
      }),
    );
  }
}
