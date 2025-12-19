import { Module } from '@nestjs/common';
import { MosquesService } from './mosques.service';
import { MosquesController } from './mosques.controller';

@Module({
  controllers: [MosquesController],
  providers: [MosquesService],
  exports: [MosquesService],
})
export class MosquesModule {}

