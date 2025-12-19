import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Query,
  UseGuards,
  Request,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { PaymentsService } from './payments.service';
import { CreatePaymentDto } from './dto/create-payment.dto';
import { TelebirrService } from './providers/telebirr.service';
import { CappaService } from './providers/cappa.service';
import { StripeService } from './providers/stripe.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';

@Controller('payments')
export class PaymentsController {
  constructor(
    private paymentsService: PaymentsService,
    private telebirrService: TelebirrService,
    private cappaService: CappaService,
    private stripeService: StripeService,
  ) {}

  @Post('create')
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.OK)
  createPayment(@Request() req, @Body() createDto: CreatePaymentDto) {
    return this.paymentsService.createPayment(req.user.id, createDto);
  }

  @Get('me')
  @UseGuards(JwtAuthGuard)
  getMyPayments(
    @Request() req,
    @Query('page') page: string = '1',
    @Query('limit') limit: string = '20',
  ) {
    return this.paymentsService.getUserPayments(
      req.user.id,
      parseInt(page),
      parseInt(limit),
    );
  }

  @Get(':paymentId')
  @UseGuards(JwtAuthGuard)
  getPayment(@Param('paymentId') paymentId: string, @Request() req) {
    return this.paymentsService.getPayment(paymentId, req.user.id);
  }

  @Post('webhook/telebirr')
  @HttpCode(HttpStatus.OK)
  async handleTelebirrWebhook(@Body() body: any) {
    const webhookResult = await this.telebirrService.handleWebhook(body);

    if (webhookResult.success && webhookResult.outTradeNo) {
      // Verify and complete payment
      await this.paymentsService.verifyPayment(
        webhookResult.outTradeNo,
        body,
      );
    }

    return { received: true, ...webhookResult };
  }

  @Post('webhook/cappa')
  @HttpCode(HttpStatus.OK)
  async handleCappaWebhook(@Body() body: any) {
    const webhookResult = await this.cappaService.handleWebhook(body);

    if (webhookResult.success && webhookResult.paymentId) {
      // Verify and complete payment
      await this.paymentsService.verifyPayment(
        webhookResult.paymentId,
        body,
      );
    }

    return { received: true, ...webhookResult };
  }

  @Post('webhook/stripe')
  @HttpCode(HttpStatus.OK)
  async handleStripeWebhook(@Body() body: any, @Request() req: any) {
    // Stripe webhooks send raw body, need to get it as buffer
    const signature = req.headers['stripe-signature'] || req.headers['stripe-signature'];
    const rawBody = JSON.stringify(body);
    
    const webhookResult = await this.stripeService.handleWebhook(
      Buffer.from(rawBody),
      signature,
    );

    if (webhookResult.success && webhookResult.paymentId) {
      // Verify and complete payment using session ID
      if (webhookResult.transactionId) {
        await this.paymentsService.verifyPayment(
          webhookResult.paymentId,
          { sessionId: webhookResult.transactionId, ...body },
        );
      }
    }

    return { received: true, ...webhookResult };
  }

  @Get('admin/all')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  getAllPayments(
    @Query('page') page: string = '1',
    @Query('limit') limit: string = '20',
    @Query('provider') provider?: string,
    @Query('status') status?: string,
    @Query('userId') userId?: string,
  ) {
    return this.paymentsService.getAllPayments(
      parseInt(page),
      parseInt(limit),
      { provider, status, userId },
    );
  }

  @Post('retry/:paymentId')
  @UseGuards(JwtAuthGuard)
  retryPayment(@Param('paymentId') paymentId: string) {
    return this.paymentsService.retryPayment(paymentId);
  }
}
