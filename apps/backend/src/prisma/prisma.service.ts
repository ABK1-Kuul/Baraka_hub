import { Injectable, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy {
  async onModuleInit() {
    await this.$connect();
  }

  async onModuleDestroy() {
    await this.$disconnect();
  }

  async enableShutdownHooks(app: any) {
    // Prisma 5.x doesn't support beforeExit event
    // Use process.on('beforeExit') or handle shutdown in onModuleDestroy
    process.on('beforeExit', async () => {
      await app.close();
    });
  }
}

