import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
  Request,
} from '@nestjs/common';
import { EventsService } from './events.service';
import { CreateEventDto } from './dto/create-event.dto';
import { CreateNewsDto } from './dto/create-news.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';

@Controller('events')
export class EventsController {
  constructor(private eventsService: EventsService) {}

  // Events
  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  createEvent(@Request() req, @Body() createDto: CreateEventDto) {
    return this.eventsService.createEvent(req.user.id, createDto);
  }

  @Get()
  getAllEvents(
    @Query('page') page: string = '1',
    @Query('limit') limit: string = '20',
    @Query('isPublished') isPublished?: string,
    @Query('upcoming') upcoming?: string,
    @Query('past') past?: string,
  ) {
    return this.eventsService.getAllEvents(parseInt(page), parseInt(limit), {
      isPublished: isPublished === 'true' ? true : isPublished === 'false' ? false : true,
      upcoming: upcoming === 'true',
      past: past === 'true',
    });
  }

  @Get(':id')
  getEventById(@Param('id') id: string) {
    return this.eventsService.getEventById(id);
  }

  @Put(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  updateEvent(
    @Param('id') id: string,
    @Request() req,
    @Body() updateDto: Partial<CreateEventDto>,
  ) {
    return this.eventsService.updateEvent(id, req.user.id, updateDto);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  deleteEvent(@Param('id') id: string, @Request() req) {
    return this.eventsService.deleteEvent(id, req.user.id);
  }
}

@Controller('news')
export class NewsController {
  constructor(private eventsService: EventsService) {}

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  createNews(@Request() req, @Body() createDto: CreateNewsDto) {
    return this.eventsService.createNews(req.user.id, createDto);
  }

  @Get()
  getAllNews(
    @Query('page') page: string = '1',
    @Query('limit') limit: string = '20',
    @Query('isPublished') isPublished?: string,
  ) {
    return this.eventsService.getAllNews(parseInt(page), parseInt(limit), {
      isPublished: isPublished === 'true' ? true : isPublished === 'false' ? false : true,
    });
  }

  @Get(':id')
  getNewsById(@Param('id') id: string) {
    return this.eventsService.getNewsById(id);
  }

  @Put(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  updateNews(
    @Param('id') id: string,
    @Request() req,
    @Body() updateDto: Partial<CreateNewsDto>,
  ) {
    return this.eventsService.updateNews(id, req.user.id, updateDto);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  deleteNews(@Param('id') id: string, @Request() req) {
    return this.eventsService.deleteNews(id, req.user.id);
  }
}
