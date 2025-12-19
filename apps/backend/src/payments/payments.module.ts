import { Module, forwardRef } from '@nestjs/common';
import { PaymentsService } from './payments.service';
import { PaymentsController } from './payments.controller';
import { TelebirrService } from './providers/telebirr.service';
import { CappaService } from './providers/cappa.service';
import { StripeService } from './providers/stripe.service';
import { SubscriptionsModule } from '../subscriptions/subscriptions.module';
import { AuditModule } from '../audit/audit.module';

@Module({
  imports: [
    forwardRef(() => SubscriptionsModule),
    AuditModule,
  ],
  controllers: [PaymentsController],
  providers: [PaymentsService, TelebirrService, CappaService, StripeService],
  exports: [PaymentsService],
})
export class PaymentsModule {}

