import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
  Request,
  NotFoundException,
} from '@nestjs/common';
import { SubscriptionsService } from './subscriptions.service';
import { CreateSubscriptionDto } from './dto/create-subscription.dto';
import { UpdateSubscriptionDto } from './dto/update-subscription.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';

@Controller('subscriptions')
@UseGuards(JwtAuthGuard)
export class SubscriptionsController {
  constructor(private subscriptionsService: SubscriptionsService) { }

  @Get('tiers')
  getAvailableTiers() {
    return this.subscriptionsService.getAvailableTiers();
  }

  @Get('me')
  async getMySubscription(@Request() req) {
    try {
      return await this.subscriptionsService.getUserSubscription(req.user.id);
    } catch (error) {
      if (error instanceof NotFoundException) {
        return null;
      }
      throw error;
    }
  }

  @Get('check')
  async checkSubscription(@Request() req) {
    const isActive = await this.subscriptionsService.isSubscriptionActive(
      req.user.id,
    );
    const tier = await this.subscriptionsService.getUserTier(req.user.id);
    return {
      isActive,
      tier,
    };
  }

  @Post('create')
  createSubscription(@Request() req, @Body() createDto: CreateSubscriptionDto) {
    return this.subscriptionsService.createOrUpdateSubscription(
      req.user.id,
      createDto,
    );
  }

  @Put('update')
  updateSubscription(
    @Request() req,
    @Body() updateDto: UpdateSubscriptionDto,
  ) {
    return this.subscriptionsService.updateSubscription(
      req.user.id,
      updateDto,
      req.user.id,
      req.user.role.name,
    );
  }

  @Delete('cancel')
  cancelSubscription(@Request() req) {
    return this.subscriptionsService.cancelSubscription(req.user.id);
  }

  @Get('admin/all')
  @UseGuards(RolesGuard)
  @Roles('ADMIN')
  getAllSubscriptions(
    @Query('page') page: string = '1',
    @Query('limit') limit: string = '20',
  ) {
    return this.subscriptionsService.getAllSubscriptions(
      parseInt(page),
      parseInt(limit),
    );
  }

  @Get('admin/:userId')
  @UseGuards(RolesGuard)
  @Roles('ADMIN')
  getUserSubscription(@Param('userId') userId: string) {
    return this.subscriptionsService.getUserSubscription(userId);
  }

  @Put('admin/:userId')
  @UseGuards(RolesGuard)
  @Roles('ADMIN')
  updateUserSubscription(
    @Param('userId') userId: string,
    @Request() req,
    @Body() updateDto: UpdateSubscriptionDto,
  ) {
    return this.subscriptionsService.updateSubscription(
      userId,
      updateDto,
      req.user.id,
      req.user.role.name,
    );
  }
}
