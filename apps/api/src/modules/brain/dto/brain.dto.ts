import { IsString, IsNotEmpty, IsOptional, IsEnum, IsObject, IsUUID } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export enum MemoryType {
  CONVERSATION = 'CONVERSATION',
  CODE = 'CODE',
  DOCUMENT = 'DOCUMENT',
  GENERAL = 'GENERAL',
}

export class CreateKnowledgeBaseDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  description?: string;
}

export class AddMemoryDto {
  @ApiProperty({ enum: MemoryType })
  @IsEnum(MemoryType)
  type: MemoryType;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  content: string;

  @ApiProperty({ required: false })
  @IsUUID()
  @IsOptional()
  knowledgeBaseId?: string;

  @ApiProperty({ required: false })
  @IsObject()
  @IsOptional()
  metadata?: any;
}

export class SearchMemoryDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  query: string;

  @ApiProperty({ required: false })
  @IsUUID()
  @IsOptional()
  knowledgeBaseId?: string;

  @ApiProperty({ required: false })
  @IsEnum(MemoryType)
  @IsOptional()
  type?: MemoryType;
}
