import { Module } from '@nestjs/common';
import { FileProcessorService } from './file-processor.service';
import { FilesController } from './files.controller';
import { MulterModule } from '@nestjs/platform-express';

@Module({
  imports: [
    MulterModule.register({ storage: require('multer').memoryStorage(), limits: { fileSize: 10 * 1024 * 1024 } }),
  ],
  controllers: [FilesController],
  providers: [FileProcessorService],
  exports: [FileProcessorService],
})
export class FilesModule {}
