import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ForbiddenException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { SubscriptionTier, SubscriptionStatus } from '@prisma/client';
import { CreateSubscriptionDto } from './dto/create-subscription.dto';
import { UpdateSubscriptionDto } from './dto/update-subscription.dto';

// Subscription tier configuration
export const SUBSCRIPTION_TIERS = {
  FREE: {
    name: 'FREE',
    price: 0,
    durationDays: null, // Lifetime
    features: ['basic_access', 'community_read'],
  },
  STANDARD: {
    name: 'STANDARD',
    price: 99, // ETB per month
    durationDays: 30,
    features: ['full_access', 'community_write', 'events_access'],
  },
  PREMIUM: {
    name: 'PREMIUM',
    price: 199, // ETB per month
    durationDays: 30,
    features: ['full_access', 'community_write', 'events_access', 'priority_support', 'form_access'],
  },
  LIFETIME: {
    name: 'LIFETIME',
    price: 2999, // ETB one-time
    durationDays: null, // Lifetime
    features: ['full_access', 'community_write', 'events_access', 'priority_support', 'form_access', 'lifetime_access'],
  },
};

@Injectable()
export class SubscriptionsService {
  constructor(private prisma: PrismaService) {}

  /**
   * Get subscription tier configuration
   */
  getTierConfig(tier: SubscriptionTier) {
    return SUBSCRIPTION_TIERS[tier];
  }

  /**
   * Get all available tiers
   */
  getAvailableTiers() {
    return Object.values(SUBSCRIPTION_TIERS);
  }

  /**
   * Get user's current subscription
   */
  async getUserSubscription(userId: string) {
    const subscription = await this.prisma.subscription.findUnique({
      where: { userId },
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
    });

    if (!subscription) {
      throw new NotFoundException('Subscription not found');
    }

    return subscription;
  }

  /**
   * Create or update subscription
   */
  async createOrUpdateSubscription(
    userId: string,
    createDto: CreateSubscriptionDto,
  ) {
    const tierConfig = this.getTierConfig(createDto.tier);

    // Calculate end date
    let endDate: Date | null = null;
    if (tierConfig.durationDays) {
      const start = createDto.startDate
        ? new Date(createDto.startDate)
        : new Date();
      endDate = new Date(start);
      endDate.setDate(endDate.getDate() + tierConfig.durationDays);
    } else if (createDto.endDate) {
      endDate = new Date(createDto.endDate);
    }

    // Check if subscription exists
    const existing = await this.prisma.subscription.findUnique({
      where: { userId },
    });

    if (existing) {
      return this.prisma.subscription.update({
        where: { userId },
        data: {
          tier: createDto.tier,
          status: 'ACTIVE',
          startDate: createDto.startDate ? new Date(createDto.startDate) : new Date(),
          endDate,
          autoRenew: createDto.tier !== 'LIFETIME' && createDto.tier !== 'FREE',
        },
      });
    }

    return this.prisma.subscription.create({
      data: {
        userId,
        tier: createDto.tier,
        status: 'ACTIVE',
        startDate: createDto.startDate ? new Date(createDto.startDate) : new Date(),
        endDate,
        autoRenew: createDto.tier !== 'LIFETIME' && createDto.tier !== 'FREE',
      },
    });
  }

  /**
   * Update subscription
   */
  async updateSubscription(
    userId: string,
    updateDto: UpdateSubscriptionDto,
    requesterId: string,
    requesterRole: string,
  ) {
    // Only admin or the user themselves can update
    if (requesterRole !== 'ADMIN' && requesterId !== userId) {
      throw new ForbiddenException('Not authorized to update this subscription');
    }

    const subscription = await this.prisma.subscription.findUnique({
      where: { userId },
    });

    if (!subscription) {
      throw new NotFoundException('Subscription not found');
    }

    const updateData: any = {};

    if (updateDto.tier) {
      updateData.tier = updateDto.tier;
      const tierConfig = this.getTierConfig(updateDto.tier);
      
      // Update end date if tier has duration
      if (tierConfig.durationDays) {
        const startDate = subscription.startDate;
        const newEndDate = new Date(startDate);
        newEndDate.setDate(newEndDate.getDate() + tierConfig.durationDays);
        updateData.endDate = newEndDate;
      } else {
        updateData.endDate = null;
      }
    }

    if (updateDto.status) {
      updateData.status = updateDto.status;
    }

    if (updateDto.autoRenew !== undefined) {
      updateData.autoRenew = updateDto.autoRenew;
    }

    if (updateDto.endDate) {
      updateData.endDate = new Date(updateDto.endDate);
    }

    return this.prisma.subscription.update({
      where: { userId },
      data: updateData,
    });
  }

  /**
   * Cancel subscription
   */
  async cancelSubscription(userId: string) {
    const subscription = await this.prisma.subscription.findUnique({
      where: { userId },
    });

    if (!subscription) {
      throw new NotFoundException('Subscription not found');
    }

    return this.prisma.subscription.update({
      where: { userId },
      data: {
        status: 'CANCELLED',
        autoRenew: false,
      },
    });
  }

  /**
   * Check if subscription is active
   */
  async isSubscriptionActive(userId: string): Promise<boolean> {
    const subscription = await this.prisma.subscription.findUnique({
      where: { userId },
    });

    if (!subscription) {
      return false;
    }

    if (subscription.status !== 'ACTIVE') {
      return false;
    }

    // Check if expired
    if (subscription.endDate && subscription.endDate < new Date()) {
      // Auto-expire
      await this.prisma.subscription.update({
        where: { userId },
        data: { status: 'EXPIRED' },
      });
      return false;
    }

    return true;
  }

  /**
   * Get subscription tier for user
   */
  async getUserTier(userId: string): Promise<SubscriptionTier> {
    const subscription = await this.prisma.subscription.findUnique({
      where: { userId },
    });

    return subscription?.tier || 'FREE';
  }

  /**
   * Check if user has access to feature
   */
  async hasFeatureAccess(userId: string, feature: string): Promise<boolean> {
    const tier = await this.getUserTier(userId);
    const tierConfig = this.getTierConfig(tier);
    return tierConfig.features.includes(feature);
  }

  /**
   * Process subscription renewal
   */
  async processRenewal(userId: string) {
    const subscription = await this.prisma.subscription.findUnique({
      where: { userId },
    });

    if (!subscription || !subscription.autoRenew) {
      return null;
    }

    const tierConfig = this.getTierConfig(subscription.tier);

    if (!tierConfig.durationDays) {
      return null; // Lifetime or free, no renewal needed
    }

    // Calculate new end date
    const newEndDate = new Date();
    newEndDate.setDate(newEndDate.getDate() + tierConfig.durationDays);

    return this.prisma.subscription.update({
      where: { userId },
      data: {
        endDate: newEndDate,
        status: 'ACTIVE',
      },
    });
  }

  /**
   * Get all subscriptions (admin only)
   */
  async getAllSubscriptions(page: number = 1, limit: number = 20) {
    const skip = (page - 1) * limit;

    const [subscriptions, total] = await Promise.all([
      this.prisma.subscription.findMany({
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
      this.prisma.subscription.count(),
    ]);

    return {
      data: subscriptions,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }
}
