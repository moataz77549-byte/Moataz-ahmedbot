import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../../../common/prisma.service';
import { VaultService } from '../../../vault/vault.service';
import axios from 'axios';
import { CreateTelegramIntegrationDto, TelegramBroadcastDto } from '../dto/telegram.dto';

@Injectable()
export class TelegramService {
  constructor(
    private prisma: PrismaService,
    private vault: VaultService,
  ) {}

  private async getBotToken(integrationId: string) {
    const integration = await this.prisma.telegramIntegration.findUnique({
      where: { id: integrationId },
    });

    if (!integration) {
      throw new NotFoundException('Telegram integration not found');
    }

    return this.vault.decrypt(integration.botToken);
  }

  async createIntegration(userId: string, dto: CreateTelegramIntegrationDto) {
    const encryptedToken = await this.vault.encrypt(dto.botToken);
    
    try {
      // Validate token and get bot info
      const response = await axios.get(`https://api.telegram.org/bot${dto.botToken}/getMe`);
      const botInfo = response.data.result;

      const integration = await this.prisma.telegramIntegration.create({
        data: {
          userId,
          botToken: encryptedToken,
          botUsername: botInfo.username,
          webhookUrl: dto.webhookUrl,
        },
      });

      if (dto.webhookUrl) {
        await axios.post(`https://api.telegram.org/bot${dto.botToken}/setWebhook`, {
          url: dto.webhookUrl,
        });
      }

      return integration;
    } catch (error) {
      throw new BadRequestException('Invalid Telegram bot token');
    }
  }

  async sendMessage(integrationId: string, chatId: string, text: string, parseMode?: string) {
    const token = await this.getBotToken(integrationId);
    const response = await axios.post(`https://api.telegram.org/bot${token}/sendMessage`, {
      chat_id: chatId,
      text,
      parse_mode: parseMode,
    });
    return response.data.result;
  }

  async broadcast(integrationId: string, dto: TelegramBroadcastDto) {
    const subscribers = await this.prisma.telegramSubscriber.findMany({
      where: { integrationId, isActive: true },
    });

    const results = [];
    for (const sub of subscribers) {
      try {
        await this.sendMessage(integrationId, sub.chatId, dto.message, dto.parseMode);
        results.push({ chatId: sub.chatId, status: 'success' });
      } catch (error) {
        results.push({ chatId: sub.chatId, status: 'failed', error: (error as Error).message });
      }
    }
    return results;
  }

  async handleWebhook(integrationId: string, update: any) {
    if (update.message) {
      const { chat, from } = update.message;
      
      // Upsert subscriber
      await this.prisma.telegramSubscriber.upsert({
        where: {
          integrationId_chatId: {
            integrationId,
            chatId: chat.id.toString(),
          },
        },
        update: {
          username: from.username,
          firstName: from.first_name,
          lastName: from.last_name,
          isActive: true,
        },
        create: {
          integrationId,
          chatId: chat.id.toString(),
          username: from.username,
          firstName: from.first_name,
          lastName: from.last_name,
        },
      });

      // Handle commands or messages
      if (update.message.text === '/start') {
        await this.sendMessage(integrationId, chat.id.toString(), 'Welcome to Moataz Digital Platform!');
      }
    }
    return { ok: true };
  }

  async getSubscribers(integrationId: string) {
    return this.prisma.telegramSubscriber.findMany({
      where: { integrationId },
    });
  }
}
