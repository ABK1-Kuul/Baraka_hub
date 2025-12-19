import { Injectable, BadRequestException, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Stripe from 'stripe';
import { SubscriptionTier } from '@prisma/client';

interface StripePaymentInit {
  paymentId: string;
  amount: number;
  userId: string;
  tier: SubscriptionTier;
  returnUrl?: string;
}

interface StripePaymentResponse {
  transactionId: string;
  paymentUrl: string;
  metadata?: any;
}

@Injectable()
export class StripeService {
  private readonly logger = new Logger(StripeService.name);
  private readonly stripe: Stripe;
  private readonly webhookSecret: string;
  private readonly returnUrl: string;

  constructor(private config: ConfigService) {
    const secretKey = this.config.get('STRIPE_SECRET_KEY');
    if (!secretKey) {
      this.logger.warn('Stripe secret key not configured');
    }
    
    this.stripe = new Stripe(secretKey || '', {
      apiVersion: '2023-10-16',
    });
    
    this.webhookSecret = this.config.get('STRIPE_WEBHOOK_SECRET') || '';
    this.returnUrl = this.config.get('FRONTEND_URL') || 'http://localhost:3000';
  }

  /**
   * Initiate Stripe payment using Checkout Session
   */
  async initiatePayment(init: StripePaymentInit): Promise<StripePaymentResponse> {
    try {
      const amount = Math.round(init.amount * 100); // Convert to cents
      const currency = 'usd'; // Stripe typically uses USD, adjust if needed
      const successUrl = init.returnUrl 
        ? `${init.returnUrl}?payment_id=${init.paymentId}&status=success`
        : `${this.returnUrl}/payments/success?payment_id=${init.paymentId}`;
      const cancelUrl = init.returnUrl
        ? `${init.returnUrl}?payment_id=${init.paymentId}&status=cancelled`
        : `${this.returnUrl}/payments/cancel?payment_id=${init.paymentId}`;

      this.logger.log(`Initiating Stripe payment for ${init.paymentId}, amount: ${amount}`);

      // Create Stripe Checkout Session
      const session = await this.stripe.checkout.sessions.create({
        payment_method_types: ['card'],
        line_items: [
          {
            price_data: {
              currency: currency,
              product_data: {
                name: `Baraka Hub ${init.tier} Subscription`,
                description: `Subscription payment for ${init.tier} tier`,
              },
              unit_amount: amount,
            },
            quantity: 1,
          },
        ],
        mode: 'payment',
        success_url: successUrl,
        cancel_url: cancelUrl,
        client_reference_id: init.paymentId,
        customer_email: undefined, // Will be collected during checkout
        metadata: {
          paymentId: init.paymentId,
          userId: init.userId,
          tier: init.tier,
        },
      });

      return {
        transactionId: session.id,
        paymentUrl: session.url || '',
        metadata: {
          sessionId: session.id,
          paymentId: init.paymentId,
        },
      };
    } catch (error) {
      this.logger.error('Stripe payment initiation error:', error);
      
      if (error instanceof Stripe.errors.StripeError) {
        throw new BadRequestException(`Stripe error: ${error.message}`);
      }
      
      throw new BadRequestException(
        `Failed to initiate Stripe payment: ${error.message}`,
      );
    }
  }

  /**
   * Verify Stripe payment using webhook event
   */
  async verifyPayment(sessionId: string, eventData: any): Promise<boolean> {
    try {
      // Retrieve the session
      const session = await this.stripe.checkout.sessions.retrieve(sessionId, {
        expand: ['payment_intent'],
      });

      if (!session) {
        this.logger.warn(`Stripe session not found: ${sessionId}`);
        return false;
      }

      // Check payment status
      if (session.payment_status === 'paid') {
        return true;
      }

      // Also check payment intent if available
      if (session.payment_intent) {
        const paymentIntent = session.payment_intent as Stripe.PaymentIntent;
        if (paymentIntent.status === 'succeeded') {
          return true;
        }
      }

      return false;
    } catch (error) {
      this.logger.error(`Error verifying Stripe payment ${sessionId}:`, error);
      return false;
    }
  }

  /**
   * Handle Stripe webhook
   */
  async handleWebhook(
    payload: string | Buffer,
    signature: string,
  ): Promise<{
    success: boolean;
    paymentId?: string;
    transactionId?: string;
    amount?: number;
    message?: string;
  }> {
    try {
      if (!this.webhookSecret) {
        this.logger.warn('Stripe webhook secret not configured');
        return {
          success: false,
          message: 'Webhook secret not configured',
        };
      }

      // Verify webhook signature
      let event: Stripe.Event;
      try {
        event = this.stripe.webhooks.constructEvent(
          payload,
          signature,
          this.webhookSecret,
        );
      } catch (err) {
        this.logger.warn('Invalid Stripe webhook signature:', err);
        return {
          success: false,
          message: 'Invalid webhook signature',
        };
      }

      // Handle different event types
      switch (event.type) {
        case 'checkout.session.completed': {
          const session = event.data.object as Stripe.Checkout.Session;
          
          if (session.payment_status === 'paid') {
            return {
              success: true,
              paymentId: session.client_reference_id || session.metadata?.paymentId,
              transactionId: session.id,
              amount: session.amount_total ? session.amount_total / 100 : 0,
            };
          }
          break;
        }

        case 'payment_intent.succeeded': {
          const paymentIntent = event.data.object as Stripe.PaymentIntent;
          
          return {
            success: true,
            paymentId: paymentIntent.metadata?.paymentId,
            transactionId: paymentIntent.id,
            amount: paymentIntent.amount ? paymentIntent.amount / 100 : 0,
          };
        }

        case 'payment_intent.payment_failed': {
          const paymentIntent = event.data.object as Stripe.PaymentIntent;
          
          return {
            success: false,
            paymentId: paymentIntent.metadata?.paymentId,
            transactionId: paymentIntent.id,
            message: paymentIntent.last_payment_error?.message || 'Payment failed',
          };
        }

        default:
          this.logger.log(`Unhandled Stripe event type: ${event.type}`);
      }

      return {
        success: false,
        message: `Unhandled event type: ${event.type}`,
      };
    } catch (error) {
      this.logger.error('Error handling Stripe webhook:', error);
      return {
        success: false,
        message: error.message,
      };
    }
  }

  /**
   * Create Stripe customer (for recurring subscriptions if needed)
   */
  async createCustomer(email: string, metadata?: Record<string, string>): Promise<Stripe.Customer> {
    try {
      return await this.stripe.customers.create({
        email,
        metadata,
      });
    } catch (error) {
      this.logger.error('Error creating Stripe customer:', error);
      throw new BadRequestException('Failed to create Stripe customer');
    }
  }

  /**
   * Retrieve payment intent
   */
  async getPaymentIntent(paymentIntentId: string): Promise<Stripe.PaymentIntent> {
    try {
      return await this.stripe.paymentIntents.retrieve(paymentIntentId);
    } catch (error) {
      this.logger.error(`Error retrieving payment intent ${paymentIntentId}:`, error);
      throw new BadRequestException('Failed to retrieve payment intent');
    }
  }

  /**
   * Refund payment
   */
  async refundPayment(paymentIntentId: string, amount?: number): Promise<Stripe.Refund> {
    try {
      const refundData: Stripe.RefundCreateParams = {
        payment_intent: paymentIntentId,
      };

      if (amount) {
        refundData.amount = Math.round(amount * 100); // Convert to cents
      }

      return await this.stripe.refunds.create(refundData);
    } catch (error) {
      this.logger.error(`Error refunding payment ${paymentIntentId}:`, error);
      throw new BadRequestException('Failed to process refund');
    }
  }

  /**
   * Query payment status
   */
  async queryPayment(sessionId: string): Promise<any> {
    try {
      const session = await this.stripe.checkout.sessions.retrieve(sessionId, {
        expand: ['payment_intent'],
      });

      return {
        id: session.id,
        paymentStatus: session.payment_status,
        status: session.status,
        amountTotal: session.amount_total ? session.amount_total / 100 : 0,
        currency: session.currency,
        metadata: session.metadata,
        paymentIntent: session.payment_intent,
      };
    } catch (error) {
      this.logger.error(`Error querying Stripe payment ${sessionId}:`, error);
      throw error;
    }
  }
}
