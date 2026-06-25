import { Injectable, Logger } from '@nestjs/common';
import { ErrorTrackerService } from '../errors/error-tracker.service';
import { ErrorCode } from '../../common/types/api-response.types';
import * as vm from 'vm';

export interface SandboxResult {
  success: boolean;
  output?: any;
  logs: string[];
  error?: string;
  executionTime: number;
}

@Injectable()
export class SandboxService {
  private readonly logger = new Logger(SandboxService.name);
  private readonly TIMEOUT_MS = 10_000;
  private readonly MAX_CODE_LENGTH = 50_000;

  constructor(private errorTracker: ErrorTrackerService) {}

  async execute(
    code: string,
    context: Record<string, any> = {},
    userId?: string,
  ): Promise<SandboxResult> {
    if (code.length > this.MAX_CODE_LENGTH) {
      return {
        success: false,
        logs: [],
        error: `Code exceeds maximum length of ${this.MAX_CODE_LENGTH} characters`,
        executionTime: 0,
      };
    }

    const logs: string[] = [];
    const start = Date.now();

    // Build sandboxed context
    const sandboxContext = vm.createContext({
      // Allowed globals
      console: {
        log: (...args: any[]) => logs.push(args.map(String).join(' ')),
        warn: (...args: any[]) => logs.push('[WARN] ' + args.map(String).join(' ')),
        error: (...args: any[]) => logs.push('[ERROR] ' + args.map(String).join(' ')),
      },
      Math,
      JSON,
      Date,
      parseInt,
      parseFloat,
      isNaN,
      isFinite,
      encodeURIComponent,
      decodeURIComponent,
      String,
      Number,
      Boolean,
      Array,
      Object,
      Error,
      // User-provided context
      ...context,
      // Blocked: require, process, fetch, eval, global, Buffer
    });

    try {
      const script = new vm.Script(code, { filename: 'sandbox.js' });
      const result = script.runInContext(sandboxContext, { timeout: this.TIMEOUT_MS });

      return {
        success: true,
        output: result,
        logs,
        executionTime: Date.now() - start,
      };
    } catch (err: any) {
      const isTimeout = err.message?.includes('timed out');

      await this.errorTracker.track({
        userId,
        errorCode: isTimeout ? ErrorCode.SANDBOX_TIMEOUT : ErrorCode.SANDBOX_EXECUTION_FAILED,
        message: `Sandbox execution failed: ${err.message}`,
        retryable: false,
      });

      return {
        success: false,
        logs,
        error: err.message,
        executionTime: Date.now() - start,
      };
    }
  }

  async executeAsync(code: string, context?: Record<string, any>, userId?: string): Promise<SandboxResult> {
    // Wrap in async IIFE
    const wrapped = `(async () => { ${code} })()`;
    return this.execute(wrapped, context, userId);
  }
}
