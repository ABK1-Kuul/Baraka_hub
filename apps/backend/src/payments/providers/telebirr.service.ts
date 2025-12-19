import { Injectable, BadRequestException, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as crypto from 'crypto';
import axios from 'axios';

interface TelebirrPaymentInit {
  paymentId: string;
  amount: number;
  userId: string;
  returnUrl?: string;
}

interface TelebirrPaymentResponse {
  transactionId: string;
  paymentUrl: string;
  metadata?: any;
}

@Injectable()
export class TelebirrService {
  private readonly logger = new Logger(TelebirrService.name);
  private readonly appId: string;
  private readonly appKey: string;
  private readonly publicKey: string;
  private readonly notifyUrl: string;
  private readonly returnUrl: string;
  private readonly apiUrl: string;

  constructor(private config: ConfigService) {
    this.appId = this.config.get('TELEBIRR_APP_ID') || '';
    this.appKey = this.config.get('TELEBIRR_APP_KEY') || '';
    this.publicKey = this.config.get('TELEBIRR_PUBLIC_KEY') || '';
    this.notifyUrl = this.config.get('TELEBIRR_NOTIFY_URL') || '';
    this.returnUrl = this.config.get('TELEBIRR_RETURN_URL') || '';
    this.apiUrl = this.config.get('TELEBIRR_API_URL') || 'https://api.telebirr.com';
  }

  /**
   * Generate signature for Telebirr API requests
   */
  private generateSignature(data: string): string {
    try {
      const sign = crypto.createSign('RSA-SHA256');
      sign.update(data);
      sign.end();
      
      // Use app key as private key for signing
      const signature = sign.sign(this.appKey, 'base64');
      return signature;
    } catch (error) {
      this.logger.error('Error generating signature:', error);
      throw new BadRequestException('Failed to generate payment signature');
    }
  }

  /**
   * Verify signature from Telebirr callback
   */
  private verifySignature(data: string, signature: string): boolean {
    try {
      const verify = crypto.createVerify('RSA-SHA256');
      verify.update(data);
      verify.end();
      
      // Use public key for verification
      return verify.verify(this.publicKey, signature, 'base64');
    } catch (error) {
      this.logger.error('Error verifying signature:', error);
      return false;
    }
  }

  /**
   * Initiate Telebirr payment
   */
  async initiatePayment(init: TelebirrPaymentInit): Promise<TelebirrPaymentResponse> {
    try {
      const timestamp = Date.now().toString();
      const nonce = crypto.randomBytes(16).toString('hex');
      const outTradeNo = init.paymentId;
      const totalAmount = Math.round(init.amount * 100); // Convert to cents
      const subject = `Baraka Hub Subscription - ${outTradeNo}`;
      const notifyUrl = this.notifyUrl || `${this.config.get('FRONTEND_URL')}/api/payments/webhook/telebirr`;
      const returnUrl = init.returnUrl || this.returnUrl || `${this.config.get('FRONTEND_URL')}/payments/success`;

      // Prepare request data
      const requestData = {
        appId: this.appId,
        outTradeNo,
        subject,
        totalAmount,
        notifyUrl,
        returnUrl,
        timestamp,
        nonceStr: nonce,
      };

      // Sort and stringify for signature
      const sortedKeys = Object.keys(requestData).sort();
      const signString = sortedKeys
        .map((key) => `${key}=${requestData[key]}`)
        .join('&');

      // Generate signature
      const sign = this.generateSignature(signString);

      // Add signature to request
      const payload = {
        ...requestData,
        sign,
      };

      this.logger.log(`Initiating Telebirr payment for ${outTradeNo}, amount: ${totalAmount}`);

      // Call Telebirr API
      const response = await axios.post(
        `${this.apiUrl}/payment/create`,
        payload,
        {
          headers: {
            'Content-Type': 'application/json',
          },
          timeout: 30000,
        },
      );

      if (response.data && response.data.code === '00000') {
        // Success
        return {
          transactionId: response.data.data?.transactionId || outTradeNo,
          paymentUrl: response.data.data?.paymentUrl || response.data.data?.payUrl,
          metadata: {
            outTradeNo,
            timestamp,
            nonce,
          },
        };
      } else {
        throw new BadRequestException(
          response.data?.message || 'Failed to initiate Telebirr payment',
        );
      }
    } catch (error) {
      this.logger.error('Telebirr payment initiation error:', error);
      
      if (error.response) {
        throw new BadRequestException(
          `Telebirr API error: ${error.response.data?.message || error.message}`,
        );
      }
      
      throw new BadRequestException(
        `Failed to initiate Telebirr payment: ${error.message}`,
      );
    }
  }

  /**
   * Verify Telebirr payment callback
   */
  async verifyPayment(transactionId: string, callbackData: any): Promise<boolean> {
    try {
      // Verify signature
      const signString = this.buildVerifyString(callbackData);
      const isValid = this.verifySignature(signString, callbackData.sign || '');

      if (!isValid) {
        this.logger.warn(`Invalid signature for transaction ${transactionId}`);
        return false;
      }

      // Verify transaction status
      if (callbackData.status !== 'SUCCESS' && callbackData.status !== 'success') {
        this.logger.warn(`Transaction ${transactionId} status: ${callbackData.status}`);
        return false;
      }

      // Optional: Verify with Telebirr API
      try {
        const verifyResponse = await axios.post(
          `${this.apiUrl}/payment/query`,
          {
            appId: this.appId,
            outTradeNo: callbackData.outTradeNo || transactionId,
            timestamp: Date.now().toString(),
          },
          {
            headers: {
              'Content-Type': 'application/json',
            },
          },
        );

        if (verifyResponse.data && verifyResponse.data.code === '00000') {
          const transactionData = verifyResponse.data.data;
          return transactionData.status === 'SUCCESS' || transactionData.status === 'success';
        }
      } catch (verifyError) {
        this.logger.warn('Failed to verify with Telebirr API, using callback data');
        // Continue with callback data verification
      }

      return true;
    } catch (error) {
      this.logger.error(`Error verifying Telebirr payment ${transactionId}:`, error);
      return false;
    }
  }

  /**
   * Build verification string from callback data
   */
  private buildVerifyString(data: any): string {
    const excludeKeys = ['sign', 'signType'];
    const sortedKeys = Object.keys(data)
      .filter((key) => !excludeKeys.includes(key))
      .sort();

    return sortedKeys
      .map((key) => `${key}=${data[key]}`)
      .join('&');
  }

  /**
   * Handle Telebirr webhook
   */
  async handleWebhook(webhookData: any): Promise<{
    success: boolean;
    transactionId?: string;
    outTradeNo?: string;
    amount?: number;
    message?: string;
  }> {
    try {
      // Verify signature
      const signString = this.buildVerifyString(webhookData);
      const isValid = this.verifySignature(signString, webhookData.sign || '');

      if (!isValid) {
        this.logger.warn('Invalid webhook signature');
        return {
          success: false,
          message: 'Invalid signature',
        };
      }

      const outTradeNo = webhookData.outTradeNo;
      const transactionId = webhookData.transactionId || webhookData.tradeNo;
      const amount = webhookData.totalAmount ? webhookData.totalAmount / 100 : 0; // Convert from cents
      const status = webhookData.status;

      if (status === 'SUCCESS' || status === 'success') {
        return {
          success: true,
          transactionId,
          outTradeNo,
          amount,
        };
      }

      return {
        success: false,
        transactionId,
        outTradeNo,
        message: `Payment status: ${status}`,
      };
    } catch (error) {
      this.logger.error('Error handling Telebirr webhook:', error);
      return {
        success: false,
        message: error.message,
      };
    }
  }

  /**
   * Query payment status
   */
  async queryPayment(outTradeNo: string): Promise<any> {
    try {
      const timestamp = Date.now().toString();
      const queryData = {
        appId: this.appId,
        outTradeNo,
        timestamp,
      };

      const signString = Object.keys(queryData)
        .sort()
        .map((key) => `${key}=${queryData[key]}`)
        .join('&');

      const sign = this.generateSignature(signString);

      const response = await axios.post(
        `${this.apiUrl}/payment/query`,
        {
          ...queryData,
          sign,
        },
        {
          headers: {
            'Content-Type': 'application/json',
          },
        },
      );

      if (response.data && response.data.code === '00000') {
        return response.data.data;
      }

      throw new BadRequestException(
        response.data?.message || 'Failed to query payment status',
      );
    } catch (error) {
      this.logger.error(`Error querying Telebirr payment ${outTradeNo}:`, error);
      throw error;
    }
  }
}
