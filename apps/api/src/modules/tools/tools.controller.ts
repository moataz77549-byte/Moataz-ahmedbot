import { Controller, Get, Post, Body, UseGuards, Req } from '@nestjs/common';
import { ToolRegistryService } from './tool-registry.service';
import { ToolExecutorService } from './tool-executor.service';
import { JwtAuthGuard } from '../iam/strategies/jwt-auth.guard';

@Controller('tools')
@UseGuards(JwtAuthGuard)
export class ToolsController {
  constructor(
    private toolRegistry: ToolRegistryService,
    private toolExecutor: ToolExecutorService,
  ) {}

  @Get()
  listTools() {
    return {
      success: true,
      data: this.toolRegistry.getAllSchemas(),
    };
  }

  @Post('execute')
  async executeTool(
    @Body() body: { tool: string; args: Record<string, any> },
    @Req() req: any,
  ) {
    const result = await this.toolExecutor.execute(
      { tool: body.tool, args: body.args ?? {} },
      req.user?.id,
    );
    return { success: result.success, data: result };
  }

  @Post('execute/batch')
  async executeBatch(
    @Body() body: { calls: Array<{ tool: string; args: Record<string, any> }> },
    @Req() req: any,
  ) {
    const results = await this.toolExecutor.executeMany(body.calls, req.user?.id);
    return { success: true, data: results };
  }
}
