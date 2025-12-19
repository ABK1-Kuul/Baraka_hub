import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class MosquesService {
  constructor(private prisma: PrismaService) {}
}

