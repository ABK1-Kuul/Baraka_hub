import { Module } from '@nestjs/common';
import { EventsService } from './events.service';
import { EventsController, NewsController } from './events.controller';
import { AuditModule } from '../audit/audit.module';

@Module({
  imports: [AuditModule],
  controllers: [EventsController, NewsController],
  providers: [EventsService],
  exports: [EventsService],
})
export class EventsModule {}

