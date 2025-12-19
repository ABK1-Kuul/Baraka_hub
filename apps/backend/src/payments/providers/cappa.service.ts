import { Injectable, BadRequestException, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as crypto from 'crypto';
import axios from 'axios';

interface CappaPaymentInit {
  paymentId: string;
  amount: number;
  userId: string;
  returnUrl?: string;
}

interface CappaPaymentResponse {
  transactionId: string;
  paymentUrl: string;
  metadata?: any;
}

@Injectable()
export class CappaService {
  private readonly logger = new Logger(CappaService.name);
  private readonly merchantId: string;
  private readonly secretKey: string;
  private readonly apiUrl: string;
  private readonly callbackUrl: string;

  constructor(private config: ConfigService) {
    this.merchantId = this.config.get('CAPPA_MERCHANT_ID') || '';
    this.secretKey = this.config.get('CAPPA_SECRET_KEY') || '';
    this.apiUrl = this.config.get('CAPPA_API_URL') || 'https://api.cbe.com.et/cappa';
    this.callbackUrl = this.config.get('CAPPA_CALLBACK_URL') || '';
  }

  /**
   * Generate encrypted payload for CBE Cappa
   */
  private encryptPayload(data: any): string {
    try {
      const jsonString = JSON.stringify(data);
      const cipher = crypto.createCipheriv(
        'aes-256-cbc',
        Buffer.from(this.secretKey.substring(0, 32), 'utf8'),
        Buffer.from(this.secretKey.substring(0, 16), 'utf8'),
      );

      let encrypted = cipher.update(jsonString, 'utf8', 'base64');
      encrypted += cipher.final('base64');

      return encrypted;
    } catch (error) {
      this.logger.error('Error encrypting payload:', error);
      throw new BadRequestException('Failed to encrypt payment payload');
    }
  }

  /**
   * Decrypt payload from CBE Cappa
   */
  private decryptPayload(encrypted: string): any {
    try {
      const decipher = crypto.createDecipheriv(
        'aes-256-cbc',
        Buffer.from(this.secretKey.substring(0, 32), 'utf8'),
        Buffer.from(this.secretKey.substring(0, 16), 'utf8'),
      );

      let decrypted = decipher.update(encrypted, 'base64', 'utf8');
      decrypted += decipher.final('utf8');

      return JSON.parse(decrypted);
    } catch (error) {
      this.logger.error('Error decrypting payload:', error);
      throw new BadRequestException('Failed to decrypt payment payload');
    }
  }

  /**
   * Generate HMAC signature
   */
  private generateSignature(data: string): string {
    return crypto
      .createHmac('sha256', this.secretKey)
      .update(data)
      .digest('hex');
  }

  /**
   * Verify HMAC signature
   */
  private verifySignature(data: string, signature: string): boolean {
    const expectedSignature = this.generateSignature(data);
    return crypto.timingSafeEqual(
      Buffer.from(signature),
      Buffer.from(expectedSignature),
    );
  }

  /**
   * Initiate CBE Cappa payment
   */
  async initiatePayment(init: CappaPaymentInit): Promise<CappaPaymentResponse> {
    try {
      const orderId = init.paymentId;
      const amount = Math.round(init.amount * 100); // Convert to cents
      const currency = 'ETB';
      const description = `Baraka Hub Subscription - ${orderId}`;
      const notifyUrl = this.callbackUrl || `${this.config.get('FRONTEND_URL')}/api/payments/webhook/cappa`;
      const returnUrl = init.returnUrl || `${this.config.get('FRONTEND_URL')}/payments/success`;

      // Prepare payment data
      const paymentData = {
        merchantId: this.merchantId,
        orderId,
        amount,
        currency,
        description,
        notifyUrl,
        returnUrl,
        timestamp: Date.now(),
      };

      // Generate signature
      const signString = Object.keys(paymentData)
        .sort()
        .map((key) => `${key}=${paymentData[key]}`)
        .join('&');
      const signature = this.generateSignature(signString);

      // Encrypt payload
      const encryptedPayload = this.encryptPayload({
        ...paymentData,
        signature,
      });

      this.logger.log(`Initiating CBE Cappa payment for ${orderId}, amount: ${amount}`);

      // Call CBE Cappa API
      const response = await axios.post(
        `${this.apiUrl}/payment/initiate`,
        {
          merchantId: this.merchantId,
          payload: encryptedPayload,
        },
        {
          headers: {
            'Content-Type': 'application/json',
          },
          timeout: 30000,
        },
      );

      if (response.data && response.data.success) {
        // Decrypt response if needed
        let paymentUrl = response.data.paymentUrl;
        let transactionId = response.data.transactionId || orderId;

        if (response.data.payload) {
          const decrypted = this.decryptPayload(response.data.payload);
          paymentUrl = decrypted.paymentUrl || paymentUrl;
          transactionId = decrypted.transactionId || transactionId;
        }

        return {
          transactionId,
          paymentUrl,
          metadata: {
            orderId,
            timestamp: paymentData.timestamp,
          },
        };
      } else {
        throw new BadRequestException(
          response.data?.message || 'Failed to initiate CBE Cappa payment',
        );
      }
    } catch (error) {
      this.logger.error('CBE Cappa payment initiation error:', error);

      if (error.response) {
        throw new BadRequestException(
          `CBE Cappa API error: ${error.response.data?.message || error.message}`,
        );
      }

      throw new BadRequestException(
        `Failed to initiate CBE Cappa payment: ${error.message}`,
      );
    }
  }

  /**
   * Verify CBE Cappa payment callback
   */
  async verifyPayment(transactionId: string, callbackData: any): Promise<boolean> {
    try {
      // Decrypt callback data if encrypted
      let data = callbackData;
      if (callbackData.payload) {
        data = this.decryptPayload(callbackData.payload);
      }

      // Verify signature
      const signString = this.buildVerifyString(data);
      const isValid = this.verifySignature(signString, data.signature || data.sign);

      if (!isValid) {
        this.logger.warn(`Invalid signature for transaction ${transactionId}`);
        return false;
      }

      // Verify transaction status
      if (data.status !== 'SUCCESS' && data.status !== 'success' && data.status !== 'COMPLETED') {
        this.logger.warn(`Transaction ${transactionId} status: ${data.status}`);
        return false;
      }

      // Optional: Verify with CBE Cappa API
      try {
        const verifyResponse = await axios.post(
          `${this.apiUrl}/payment/verify`,
          {
            merchantId: this.merchantId,
            transactionId: data.transactionId || transactionId,
            orderId: data.orderId,
          },
          {
            headers: {
              'Content-Type': 'application/json',
            },
          },
        );

        if (verifyResponse.data && verifyResponse.data.success) {
          return verifyResponse.data.status === 'SUCCESS' || verifyResponse.data.status === 'COMPLETED';
        }
      } catch (verifyError) {
        this.logger.warn('Failed to verify with CBE Cappa API, using callback data');
        // Continue with callback data verification
      }

      return true;
    } catch (error) {
      this.logger.error(`Error verifying CBE Cappa payment ${transactionId}:`, error);
      return false;
    }
  }

  /**
   * Build verification string from callback data
   */
  private buildVerifyString(data: any): string {
    const excludeKeys = ['sign', 'signature', 'payload'];
    const sortedKeys = Object.keys(data)
      .filter((key) => !excludeKeys.includes(key))
      .sort();

    return sortedKeys
      .map((key) => `${key}=${data[key]}`)
      .join('&');
  }

  /**
   * Handle CBE Cappa webhook
   */
  async handleWebhook(webhookData: any): Promise<{
    success: boolean;
    transactionId?: string;
    paymentId?: string;
    amount?: number;
    message?: string;
  }> {
    try {
      // Decrypt if needed
      let data = webhookData;
      if (webhookData.payload) {
        data = this.decryptPayload(webhookData.payload);
      }

      // Verify signature
      const signString = this.buildVerifyString(data);
      const isValid = this.verifySignature(signString, data.signature || data.sign || '');

      if (!isValid) {
        this.logger.warn('Invalid webhook signature');
        return {
          success: false,
          message: 'Invalid signature',
        };
      }

      const orderId = data.orderId;
      const transactionId = data.transactionId || data.transaction_id;
      const amount = data.amount ? data.amount / 100 : 0; // Convert from cents
      const status = data.status;

      if (status === 'SUCCESS' || status === 'success' || status === 'COMPLETED') {
        return {
          success: true,
          transactionId,
          paymentId: orderId,
          amount,
        };
      }

      return {
        success: false,
        transactionId,
        paymentId: orderId,
        message: `Payment status: ${status}`,
      };
    } catch (error) {
      this.logger.error('Error handling CBE Cappa webhook:', error);
      return {
        success: false,
        message: error.message,
      };
    }
  }

  /**
   * Query payment status
   */
  async queryPayment(orderId: string): Promise<any> {
    try {
      const queryData = {
        merchantId: this.merchantId,
        orderId,
        timestamp: Date.now(),
      };

      const signString = Object.keys(queryData)
        .sort()
        .map((key) => `${key}=${queryData[key]}`)
        .join('&');
      const signature = this.generateSignature(signString);

      const response = await axios.post(
        `${this.apiUrl}/payment/query`,
        {
          ...queryData,
          signature,
        },
        {
          headers: {
            'Content-Type': 'application/json',
          },
        },
      );

      if (response.data && response.data.success) {
        return response.data.data;
      }

      throw new BadRequestException(
        response.data?.message || 'Failed to query payment status',
      );
    } catch (error) {
      this.logger.error(`Error querying CBE Cappa payment ${orderId}:`, error);
      throw error;
    }
  }
}
