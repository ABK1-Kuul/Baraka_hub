import { IsEnum, IsNumber, IsString, IsOptional, Min } from 'class-validator';
import { PaymentProvider, SubscriptionTier } from '@prisma/client';

export class CreatePaymentDto {
  @IsEnum(PaymentProvider)
  provider: PaymentProvider;

  @IsEnum(SubscriptionTier)
  tier: SubscriptionTier;

  @IsNumber()
  @Min(0.01)
  amount: number;

  @IsString()
  @IsOptional()
  currency?: string;

  @IsString()
  @IsOptional()
  returnUrl?: string;
}

