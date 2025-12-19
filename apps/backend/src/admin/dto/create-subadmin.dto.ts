import { IsString, IsEmail, IsOptional, IsArray, IsBoolean } from 'class-validator';

export class CreateSubadminDto {
  @IsEmail()
  email: string;

  @IsString()
  password: string;

  @IsString()
  @IsOptional()
  firstName?: string;

  @IsString()
  @IsOptional()
  lastName?: string;

  @IsString()
  @IsOptional()
  phone?: string;

  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  mosqueIds?: string[];

  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  regionIds?: string[];

  @IsBoolean()
  @IsOptional()
  canCollectData?: boolean;

  @IsString()
  @IsOptional()
  notes?: string;
}

