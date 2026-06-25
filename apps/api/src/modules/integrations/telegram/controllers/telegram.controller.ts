import { Controller, Post, Get, Body, Param, UseGuards } from '@nestjs/common';
import { TelegramService } from '../services/telegram.service';
import { JwtAuthGuard } from '../../../iam/guards/jwt-auth.guard';
import { CurrentUser } from '../../../../common/decorators/current-user.decorator';
import { CreateTelegramIntegrationDto, TelegramBroadcastDto, TelegramSendMessageDto } from '../dto/telegram.dto';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';

@ApiTags('Integrations - Telegram')
@Controller('integrations/telegram')
export class TelegramController {
  constructor(private readonly telegramService: TelegramService) {}

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Post('setup')
  @ApiOperation({ summary: 'Setup Telegram bot integration' })
  async setup(@CurrentUser('id') userId: string, @Body() dto: CreateTelegramIntegrationDto) {
    return this.telegramService.createIntegration(userId, dto);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Get(':id/subscribers')
  @ApiOperation({ summary: 'List bot subscribers' })
  async listSubscribers(@Param('id') id: string) {
    return this.telegramService.getSubscribers(id);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Post(':id/broadcast')
  @ApiOperation({ summary: 'Broadcast message to all subscribers' })
  async broadcast(@Param('id') id: string, @Body() dto: TelegramBroadcastDto) {
    return this.telegramService.broadcast(id, dto);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Post(':id/send')
  @ApiOperation({ summary: 'Send message to specific chat' })
  async sendMessage(@Param('id') id: string, @Body() dto: TelegramSendMessageDto) {
    return this.telegramService.sendMessage(id, dto.chatId, dto.text);
  }

  @Post(':id/webhook')
  @ApiOperation({ summary: 'Handle Telegram webhook' })
  async handleWebhook(@Param('id') id: string, @Body() update: any) {
    return this.telegramService.handleWebhook(id, update);
  }
}
