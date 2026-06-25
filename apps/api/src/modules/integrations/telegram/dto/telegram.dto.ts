import { IsString, IsNotEmpty, IsOptional, IsUrl } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateTelegramIntegrationDto {
  @ApiProperty({ example: '123456789:ABCdefGHIjklMNOpqrsTUVwxyz' })
  @IsString()
  @IsNotEmpty()
  botToken: string;

  @ApiProperty({ required: false })
  @IsUrl()
  @IsOptional()
  webhookUrl?: string;
}

export class TelegramBroadcastDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  message: string;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  parseMode?: 'Markdown' | 'HTML';
}

export class TelegramSendMessageDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  chatId: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  text: string;
}
