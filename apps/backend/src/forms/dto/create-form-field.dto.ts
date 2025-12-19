import { IsEnum, IsString, IsOptional, IsBoolean, IsNumber, IsArray, IsObject } from 'class-validator';
import { FieldType } from '@prisma/client';

export class CreateFormFieldDto {
  @IsEnum(FieldType)
  type: FieldType;

  @IsString()
  label: string;

  @IsString()
  name: string;

  @IsOptional()
  @IsString()
  placeholder?: string;

  @IsOptional()
  @IsBoolean()
  required?: boolean;

  @IsOptional()
  @IsNumber()
  order?: number;

  @IsOptional()
  @IsObject()
  validation?: any;

  @IsOptional()
  @IsArray()
  options?: any[];

  @IsOptional()
  @IsObject()
  conditionalLogic?: any;

  @IsOptional()
  @IsObject()
  metadata?: any;
}

