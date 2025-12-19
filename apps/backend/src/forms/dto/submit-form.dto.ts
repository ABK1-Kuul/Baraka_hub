import { IsString, IsObject, IsOptional, IsBoolean } from 'class-validator';

export class SubmitFormDto {
  @IsString()
  formId: string;

  @IsOptional()
  @IsString()
  assignmentId?: string;

  @IsObject()
  data: Record<string, any>;

  @IsOptional()
  @IsBoolean()
  isOffline?: boolean;

  @IsOptional()
  metadata?: any;
}

