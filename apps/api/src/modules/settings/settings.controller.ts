import { Controller, Get, Patch, Body, UseGuards, Req } from '@nestjs/common';
import { SettingsService } from './settings.service';
import { JwtAuthGuard } from '../iam/strategies/jwt-auth.guard';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';

@ApiTags('Settings')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('settings')
export class SettingsController {
  constructor(private readonly settingsService: SettingsService) {}

  @Get()
  @ApiOperation({ summary: 'Get current user settings' })
  getSettings(@Req() req) {
    return this.settingsService.getSettings(req.user.sub);
  }

  @Patch()
  @ApiOperation({ summary: 'Update user settings' })
  updateSettings(@Req() req, @Body() dto: {
    theme?: string;
    language?: string;
    notifications?: boolean;
    twoFactorEnabled?: boolean;
  }) {
    return this.settingsService.updateSettings(req.user.sub, dto);
  }
}
