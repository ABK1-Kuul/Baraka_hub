import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ForbiddenException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateEventDto } from './dto/create-event.dto';
import { CreateNewsDto } from './dto/create-news.dto';
import { AuditService } from '../audit/audit.service';

@Injectable()
export class EventsService {
  constructor(
    private prisma: PrismaService,
    private auditService: AuditService,
  ) {}

  // Events
  /**
   * Create event
   */
  async createEvent(userId: string, createDto: CreateEventDto) {
    const event = await this.prisma.event.create({
      data: {
        title: createDto.title,
        description: createDto.description,
        startDate: new Date(createDto.startDate),
        endDate: createDto.endDate ? new Date(createDto.endDate) : null,
        location: createDto.location,
        latitude: createDto.latitude ? createDto.latitude.toString() : null,
        longitude: createDto.longitude ? createDto.longitude.toString() : null,
        imageUrl: createDto.imageUrl,
        isPublished: createDto.isPublished || false,
        metadata: createDto.metadata || {},
      },
    });

    // Audit log
    await this.auditService.log(
      'event_created',
      'Event',
      event.id,
      userId,
      { title: event.title },
    );

    return event;
  }

  /**
   * Get all events
   */
  async getAllEvents(
    page: number = 1,
    limit: number = 20,
    filters?: { isPublished?: boolean; upcoming?: boolean; past?: boolean },
  ) {
    const skip = (page - 1) * limit;
    const where: any = {};

    if (filters?.isPublished !== undefined) {
      where.isPublished = filters.isPublished;
    }

    if (filters?.upcoming) {
      where.startDate = { gte: new Date() };
    }

    if (filters?.past) {
      where.startDate = { lt: new Date() };
    }

    const [events, total] = await Promise.all([
      this.prisma.event.findMany({
        where,
        skip,
        take: limit,
        orderBy: { startDate: 'asc' },
      }),
      this.prisma.event.count({ where }),
    ]);

    return {
      data: events,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  /**
   * Get event by ID
   */
  async getEventById(eventId: string) {
    const event = await this.prisma.event.findUnique({
      where: { id: eventId },
    });

    if (!event) {
      throw new NotFoundException('Event not found');
    }

    // Increment view count
    await this.prisma.event.update({
      where: { id: eventId },
      data: { viewCount: { increment: 1 } },
    });

    return event;
  }

  /**
   * Update event
   */
  async updateEvent(eventId: string, userId: string, updateDto: Partial<CreateEventDto>) {
    const event = await this.prisma.event.findUnique({
      where: { id: eventId },
    });

    if (!event) {
      throw new NotFoundException('Event not found');
    }

    // Check permissions (admin only for now)
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: { role: true },
    });

    if (user?.role.name !== 'ADMIN') {
      throw new ForbiddenException('Only admins can update events');
    }

    const updateData: any = {};

    if (updateDto.title) updateData.title = updateDto.title;
    if (updateDto.description !== undefined) updateData.description = updateDto.description;
    if (updateDto.startDate) updateData.startDate = new Date(updateDto.startDate);
    if (updateDto.endDate !== undefined) {
      updateData.endDate = updateDto.endDate ? new Date(updateDto.endDate) : null;
    }
    if (updateDto.location !== undefined) updateData.location = updateDto.location;
    if (updateDto.latitude !== undefined) {
      updateData.latitude = updateDto.latitude ? updateDto.latitude.toString() : null;
    }
    if (updateDto.longitude !== undefined) {
      updateData.longitude = updateDto.longitude ? updateDto.longitude.toString() : null;
    }
    if (updateDto.imageUrl !== undefined) updateData.imageUrl = updateDto.imageUrl;
    if (updateDto.isPublished !== undefined) updateData.isPublished = updateDto.isPublished;
    if (updateDto.metadata) updateData.metadata = updateDto.metadata;

    const updatedEvent = await this.prisma.event.update({
      where: { id: eventId },
      data: updateData,
    });

    // Audit log
    await this.auditService.log(
      'event_updated',
      'Event',
      eventId,
      userId,
      {},
    );

    return updatedEvent;
  }

  /**
   * Delete event
   */
  async deleteEvent(eventId: string, userId: string) {
    const event = await this.prisma.event.findUnique({
      where: { id: eventId },
    });

    if (!event) {
      throw new NotFoundException('Event not found');
    }

    // Check permissions
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: { role: true },
    });

    if (user?.role.name !== 'ADMIN') {
      throw new ForbiddenException('Only admins can delete events');
    }

    await this.prisma.event.delete({
      where: { id: eventId },
    });

    // Audit log
    await this.auditService.log(
      'event_deleted',
      'Event',
      eventId,
      userId,
      {},
    );

    return { message: 'Event deleted successfully' };
  }

  // News
  /**
   * Create news
   */
  async createNews(userId: string, createDto: CreateNewsDto) {
    const news = await this.prisma.news.create({
      data: {
        title: createDto.title,
        content: createDto.content,
        excerpt: createDto.excerpt,
        imageUrl: createDto.imageUrl,
        author: createDto.author,
        isPublished: createDto.isPublished || false,
        metadata: createDto.metadata || {},
      },
    });

    // Audit log
    await this.auditService.log(
      'news_created',
      'News',
      news.id,
      userId,
      { title: news.title },
    );

    return news;
  }

  /**
   * Get all news
   */
  async getAllNews(
    page: number = 1,
    limit: number = 20,
    filters?: { isPublished?: boolean },
  ) {
    const skip = (page - 1) * limit;
    const where: any = {};

    if (filters?.isPublished !== undefined) {
      where.isPublished = filters.isPublished;
    }

    const [news, total] = await Promise.all([
      this.prisma.news.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.news.count({ where }),
    ]);

    return {
      data: news,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  /**
   * Get news by ID
   */
  async getNewsById(newsId: string) {
    const news = await this.prisma.news.findUnique({
      where: { id: newsId },
    });

    if (!news) {
      throw new NotFoundException('News not found');
    }

    // Increment view count
    await this.prisma.news.update({
      where: { id: newsId },
      data: { viewCount: { increment: 1 } },
    });

    return news;
  }

  /**
   * Update news
   */
  async updateNews(newsId: string, userId: string, updateDto: Partial<CreateNewsDto>) {
    const news = await this.prisma.news.findUnique({
      where: { id: newsId },
    });

    if (!news) {
      throw new NotFoundException('News not found');
    }

    // Check permissions
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: { role: true },
    });

    if (user?.role.name !== 'ADMIN') {
      throw new ForbiddenException('Only admins can update news');
    }

    const updateData: any = {};

    if (updateDto.title) updateData.title = updateDto.title;
    if (updateDto.content) updateData.content = updateDto.content;
    if (updateDto.excerpt !== undefined) updateData.excerpt = updateDto.excerpt;
    if (updateDto.imageUrl !== undefined) updateData.imageUrl = updateDto.imageUrl;
    if (updateDto.author !== undefined) updateData.author = updateDto.author;
    if (updateDto.isPublished !== undefined) updateData.isPublished = updateDto.isPublished;
    if (updateDto.metadata) updateData.metadata = updateDto.metadata;

    const updatedNews = await this.prisma.news.update({
      where: { id: newsId },
      data: updateData,
    });

    // Audit log
    await this.auditService.log(
      'news_updated',
      'News',
      newsId,
      userId,
      {},
    );

    return updatedNews;
  }

  /**
   * Delete news
   */
  async deleteNews(newsId: string, userId: string) {
    const news = await this.prisma.news.findUnique({
      where: { id: newsId },
    });

    if (!news) {
      throw new NotFoundException('News not found');
    }

    // Check permissions
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: { role: true },
    });

    if (user?.role.name !== 'ADMIN') {
      throw new ForbiddenException('Only admins can delete news');
    }

    await this.prisma.news.delete({
      where: { id: newsId },
    });

    // Audit log
    await this.auditService.log(
      'news_deleted',
      'News',
      newsId,
      userId,
      {},
    );

    return { message: 'News deleted successfully' };
  }
}
