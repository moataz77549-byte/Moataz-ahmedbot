import { Controller, Get, Post, Param, Body, UseGuards, Req } from '@nestjs/common';
import { TemplatesService } from './templates.service';
import { JwtAuthGuard } from '../iam/strategies/jwt-auth.guard';

@Controller('templates')
@UseGuards(JwtAuthGuard)
export class TemplatesController {
  constructor(private templatesService: TemplatesService) {}

  @Get()
  listTemplates() {
    return { success: true, data: this.templatesService.getBuiltinTemplates() };
  }

  @Get(':id')
  getTemplate(@Param('id') id: string) {
    const template = this.templatesService.findBuiltin(id);
    if (!template) return { success: false, error: 'Template not found' };
    return { success: true, data: template };
  }

  @Post()
  async createTemplate(
    @Body() body: { name: string; description: string; content: string; isPublic?: boolean },
    @Req() req: any,
  ) {
    const data = await this.templatesService.create(req.user.id, body);
    return { success: true, data };
  }

  @Post(':id/render')
  async renderTemplate(
    @Param('id') id: string,
    @Body() body: { variables: Record<string, string> },
  ) {
    const rendered = await this.templatesService.renderById(id, body.variables ?? {});
    return { success: true, data: { rendered } };
  }
}
