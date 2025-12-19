import { IsString, IsOptional } from 'class-validator';

export class ReportPostDto {
  @IsString()
  reason: string;

  @IsOptional()
  @IsString()
  description?: string;
}

