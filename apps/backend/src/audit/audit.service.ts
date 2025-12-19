import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class AuditService {
  constructor(private prisma: PrismaService) {}

  async log(action: string, entityType: string, entityId: string, userId?: string, changes?: any, ipAddress?: string, userAgent?: string) {
    return this.prisma.auditLog.create({
      data: {
        userId,
        action,
        entityType,
        entityId,
        changes,
        ipAddress,
        userAgent,
      },
    });
  }
}

