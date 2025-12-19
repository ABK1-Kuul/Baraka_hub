import {
  Injectable,
  NotFoundException,
  BadRequestException,
  Inject,
  forwardRef,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../prisma/prisma.service';
import { PaymentProvider, PaymentStatus, SubscriptionTier } from '@prisma/client';
import { CreatePaymentDto } from './dto/create-payment.dto';
import { TelebirrService } from './providers/telebirr.service';
import { CappaService } from './providers/cappa.service';
import { StripeService } from './providers/stripe.service';
import { SubscriptionsService } from '../subscriptions/subscriptions.service';
import { AuditService } from '../audit/audit.service';

@Injectable()
export class PaymentsService {
  constructor(
    private prisma: PrismaService,
    private config: ConfigService,
    private telebirrService: TelebirrService,
    private cappaService: CappaService,
    private stripeService: StripeService,
    @Inject(forwardRef(() => SubscriptionsService))
    private subscriptionsService: SubscriptionsService,
    private auditService: AuditService,
  ) {}

  /**
   * Create payment and initiate payment process
   */
  async createPayment(userId: string, createDto: CreatePaymentDto) {
    // Get tier configuration
    const tierConfig = this.subscriptionsService.getTierConfig(createDto.tier);

    // Validate amount matches tier price
    if (createDto.amount !== tierConfig.price) {
      throw new BadRequestException(
        `Amount must match tier price: ${tierConfig.price} ETB`,
      );
    }

    // Create payment record
    const payment = await this.prisma.payment.create({
      data: {
        userId,
        amount: createDto.amount,
        currency: createDto.currency || 'ETB',
        provider: createDto.provider,
        status: 'PENDING',
      },
    });

    // Initiate payment based on provider
    let paymentResult: any;

    try {
      switch (createDto.provider) {
        case 'TELEBIRR':
          paymentResult = await this.telebirrService.initiatePayment({
            paymentId: payment.id,
            amount: createDto.amount,
            userId,
            returnUrl: createDto.returnUrl,
          });
          break;

        case 'CBE_CAPPA':
          paymentResult = await this.cappaService.initiatePayment({
            paymentId: payment.id,
            amount: createDto.amount,
            userId,
            returnUrl: createDto.returnUrl,
          });
          break;

        case 'STRIPE':
          paymentResult = await this.stripeService.initiatePayment({
            paymentId: payment.id,
            amount: createDto.amount,
            userId,
            tier: createDto.tier,
            returnUrl: createDto.returnUrl,
          });
          break;

        default:
          throw new BadRequestException('Invalid payment provider');
      }

      // Update payment with provider transaction ID
      await this.prisma.payment.update({
        where: { id: payment.id },
        data: {
          providerTxId: paymentResult.transactionId,
          metadata: paymentResult.metadata || {},
        },
      });

      // Audit log
      await this.auditService.log(
        'payment_created',
        'Payment',
        payment.id,
        userId,
        { provider: createDto.provider, amount: createDto.amount },
      );

      return {
        paymentId: payment.id,
        ...paymentResult,
      };
    } catch (error) {
      // Update payment status to failed
      await this.prisma.payment.update({
        where: { id: payment.id },
        data: {
          status: 'FAILED',
          errorMessage: error.message,
        },
      });

      throw error;
    }
  }

  /**
   * Verify and complete payment
   */
  async verifyPayment(paymentId: string, providerData: any) {
    const payment = await this.prisma.payment.findUnique({
      where: { id: paymentId },
      include: { user: true },
    });

    if (!payment) {
      throw new NotFoundException('Payment not found');
    }

    if (payment.status === 'COMPLETED') {
      return payment; // Already processed
    }

      // Verify with provider
      let verified = false;

      try {
        switch (payment.provider) {
          case 'TELEBIRR':
            verified = await this.telebirrService.verifyPayment(
              payment.providerTxId || payment.id,
              providerData,
            );
            break;

          case 'CBE_CAPPA':
            verified = await this.cappaService.verifyPayment(
              payment.providerTxId || payment.id,
              providerData,
            );
            break;

          case 'STRIPE':
            // For Stripe, use sessionId from providerData if available
            const sessionId = providerData?.sessionId || payment.providerTxId || payment.id;
            verified = await this.stripeService.verifyPayment(
              sessionId,
              providerData,
            );
            break;
        }

      if (verified) {
        // Update payment status
        await this.prisma.payment.update({
          where: { id: paymentId },
          data: {
            status: 'COMPLETED',
            completedAt: new Date(),
            metadata: {
              ...(payment.metadata as any),
              verification: providerData,
            },
          },
        });

        // Update or create subscription
        // Determine tier from payment amount or metadata
        const tier = this.determineTierFromAmount(payment.amount.toNumber());
        
        await this.subscriptionsService.createOrUpdateSubscription(
          payment.userId,
          {
            tier,
            startDate: new Date().toISOString(),
          },
        );

        // Audit log
        await this.auditService.log(
          'payment_completed',
          'Payment',
          paymentId,
          payment.userId,
          { provider: payment.provider, amount: payment.amount.toNumber() },
        );
      } else {
        throw new BadRequestException('Payment verification failed');
      }
    } catch (error) {
      // Update payment status
      await this.prisma.payment.update({
        where: { id: paymentId },
        data: {
          status: 'FAILED',
          errorMessage: error.message,
        },
      });

      throw error;
    }

    return payment;
  }

  /**
   * Get payment by ID
   */
  async getPayment(paymentId: string, userId?: string) {
    const payment = await this.prisma.payment.findUnique({
      where: { id: paymentId },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
          },
        },
        subscription: true,
      },
    });

    if (!payment) {
      throw new NotFoundException('Payment not found');
    }

    // Check authorization
    if (userId && payment.userId !== userId) {
      throw new BadRequestException('Not authorized to view this payment');
    }

    return payment;
  }

  /**
   * Get user payments
   */
  async getUserPayments(userId: string, page: number = 1, limit: number = 20) {
    const skip = (page - 1) * limit;

    const [payments, total] = await Promise.all([
      this.prisma.payment.findMany({
        where: { userId },
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.payment.count({ where: { userId } }),
    ]);

    return {
      data: payments,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  /**
   * Get all payments (admin)
   */
  async getAllPayments(page: number = 1, limit: number = 20, filters?: any) {
    const skip = (page - 1) * limit;
    const where: any = {};

    if (filters?.provider) {
      where.provider = filters.provider;
    }

    if (filters?.status) {
      where.status = filters.status;
    }

    if (filters?.userId) {
      where.userId = filters.userId;
    }

    const [payments, total] = await Promise.all([
      this.prisma.payment.findMany({
        where,
        skip,
        take: limit,
        include: {
          user: {
            select: {
              id: true,
              email: true,
              firstName: true,
              lastName: true,
            },
          },
        },
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.payment.count({ where }),
    ]);

    return {
      data: payments,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  /**
   * Determine subscription tier from payment amount
   */
  private determineTierFromAmount(amount: number): SubscriptionTier {
    const tiers = this.subscriptionsService.getAvailableTiers();
    
    for (const tier of tiers) {
      if (tier.price === amount) {
        return tier.name as SubscriptionTier;
      }
    }

    // Default to STANDARD if amount doesn't match
    return 'STANDARD';
  }

  /**
   * Retry failed payment
   */
  async retryPayment(paymentId: string) {
    const payment = await this.prisma.payment.findUnique({
      where: { id: paymentId },
    });

    if (!payment) {
      throw new NotFoundException('Payment not found');
    }

    if (payment.status !== 'FAILED') {
      throw new BadRequestException('Can only retry failed payments');
    }

    // Create new payment with same details
    return this.createPayment(payment.userId, {
      provider: payment.provider,
      tier: this.determineTierFromAmount(Number(payment.amount)),
      amount: Number(payment.amount),
      currency: payment.currency,
    });
  }
}
