import {
  Controller, Post, Get, Param, UseGuards, Req,
  UploadedFile, UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { FileProcessorService } from './file-processor.service';
import { JwtAuthGuard } from '../iam/strategies/jwt-auth.guard';

interface MulterFile {
  fieldname: string;
  originalname: string;
  encoding: string;
  mimetype: string;
  size: number;
  buffer: Buffer;
}

@Controller('files')
@UseGuards(JwtAuthGuard)
export class FilesController {
  constructor(private fileProcessor: FileProcessorService) {}

  @Post('upload')
  @UseInterceptors(FileInterceptor('file'))
  async uploadFile(@UploadedFile() file: MulterFile, @Req() req: any) {

    if (!file) return { success: false, error: 'No file provided' };

    const processed = await this.fileProcessor.processBuffer(
      file.buffer,
      file.originalname,
      file.mimetype,
      req.user.id,
    );

    return {
      success: true,
      data: {
        id: processed.id,
        name: processed.originalName,
        size: processed.size,
        chunks: processed.chunks.length,
        metadata: processed.metadata,
      },
    };
  }

  @Get(':id')
  async getFile(@Param('id') id: string) {
    const file = await this.fileProcessor.getFile(id);
    if (!file) return { success: false, error: 'File not found' };
    return { success: true, data: file };
  }

  @Get(':id/chunks')
  async getChunks(@Param('id') id: string) {
    const chunks = await this.fileProcessor.getChunksForEmbedding(id);
    return { success: true, data: chunks };
  }
}
