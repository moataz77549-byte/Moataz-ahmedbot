import { Injectable, Logger } from '@nestjs/common';
import { ToolRegistryService, ToolCall, ToolResult } from './tool-registry.service';
import { ErrorTrackerService } from '../errors/error-tracker.service';
import { ErrorCode } from '../../common/types/api-response.types';

@Injectable()
export class ToolExecutorService {
  private readonly logger = new Logger(ToolExecutorService.name);

  constructor(
    private toolRegistry: ToolRegistryService,
    private errorTracker: ErrorTrackerService,
  ) {}

  async execute(call: ToolCall, userId?: string): Promise<ToolResult> {
    const start = Date.now();
    const tool = this.toolRegistry.get(call.tool);

    if (!tool) {
      await this.errorTracker.track({
        userId,
        errorCode: ErrorCode.TOOL_NOT_FOUND,
        message: `Tool not found: ${call.tool}`,
        retryable: false,
      });
      return {
        tool: call.tool,
        success: false,
        error: `Tool '${call.tool}' is not registered`,
        latency: Date.now() - start,
      };
    }

    try {
      this.logger.debug(`Executing tool: ${call.tool} with args: ${JSON.stringify(call.args)}`);
      const result = await Promise.race([
        tool.execute(call.args),
        new Promise((_, reject) =>
          setTimeout(() => reject(new Error('Tool execution timeout (15s)')), 15_000),
        ),
      ]);

      const latency = Date.now() - start;
      this.logger.debug(`Tool ${call.tool} completed in ${latency}ms`);

      return { tool: call.tool, success: true, result, latency };
    } catch (err: any) {
      const latency = Date.now() - start;
      await this.errorTracker.track({
        userId,
        errorCode: ErrorCode.TOOL_EXECUTION_FAILED,
        message: `Tool ${call.tool} failed: ${err.message}`,
        retryable: false,
        metadata: { args: call.args },
      });

      return { tool: call.tool, success: false, error: err.message, latency };
    }
  }

  async executeMany(calls: ToolCall[], userId?: string): Promise<ToolResult[]> {
    return Promise.all(calls.map((call) => this.execute(call, userId)));
  }
}
