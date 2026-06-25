import { Controller, Post, Body, UseGuards, Req } from '@nestjs/common';
import { SandboxService } from './sandbox.service';
import { JwtAuthGuard } from '../iam/strategies/jwt-auth.guard';

@Controller('sandbox')
@UseGuards(JwtAuthGuard)
export class SandboxController {
  constructor(private sandboxService: SandboxService) {}

  @Post('execute')
  async execute(
    @Body() body: { code: string; context?: Record<string, any>; async?: boolean },
    @Req() req: any,
  ) {
    const result = body.async
      ? await this.sandboxService.executeAsync(body.code, body.context, req.user?.id)
      : await this.sandboxService.execute(body.code, body.context ?? {}, req.user?.id);

    return { success: result.success, data: result };
  }
}
