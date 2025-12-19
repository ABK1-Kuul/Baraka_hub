import { Controller } from '@nestjs/common';
import { MosquesService } from './mosques.service';

@Controller('mosques')
export class MosquesController {
  constructor(private mosquesService: MosquesService) {}
}

