import { IsString, IsOptional, IsDateString, IsBoolean, IsArray } from 'class-validator';

export class CreateFormAssignmentDto {
  @IsString()
  formId: string;

  @IsOptional()
  @IsString()
  userId?: string;

  @IsOptional()
  @IsString()
  mosqueId?: string;

  @IsOptional()
  @IsString()
  regionId?: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  userIds?: string[]; // For bulk assignment

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  mosqueIds?: string[]; // For bulk assignment

  @IsOptional()
  @IsDateString()
  dueDate?: string;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}

