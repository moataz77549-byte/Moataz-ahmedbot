import { Controller, Post, Get, Body, UseGuards, Query, Param } from '@nestjs/common';
import { BrainService } from '../services/brain.service';
import { JwtAuthGuard } from '../../iam/guards/jwt-auth.guard';
import { CurrentUser } from '../../../common/decorators/current-user.decorator';
import { AddMemoryDto, SearchMemoryDto, CreateKnowledgeBaseDto } from '../dto/brain.dto';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';

@ApiTags('Project Brain')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('brain')
export class BrainController {
  constructor(private readonly brainService: BrainService) {}

  @Post('knowledge-base')
  @ApiOperation({ summary: 'Create a new knowledge base' })
  async createKB(@CurrentUser('id') userId: string, @Body() dto: CreateKnowledgeBaseDto) {
    return this.brainService.createKnowledgeBase(userId, dto);
  }

  @Post('memory')
  @ApiOperation({ summary: 'Add a memory entry' })
  async addMemory(@CurrentUser('id') userId: string, @Body() dto: AddMemoryDto) {
    return this.brainService.addMemory(userId, dto);
  }

  @Post('search')
  @ApiOperation({ summary: 'Semantic search across memories' })
  async search(@CurrentUser('id') userId: string, @Body() dto: SearchMemoryDto) {
    return this.brainService.semanticSearch(userId, dto);
  }

  @Get('rag-context')
  @ApiOperation({ summary: 'Get optimized context for RAG' })
  async getContext(
    @CurrentUser('id') userId: string,
    @Query('query') query: string,
    @Query('knowledgeBaseId') kbId?: string,
  ) {
    return this.brainService.getRAGContext(userId, query, kbId);
  }
}
