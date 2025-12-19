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
} from '@nestjs/common';
import { AdminService } from './admin.service';
import { CreateSubadminDto } from './dto/create-subadmin.dto';
import { UpdateSubadminDto } from './dto/update-subadmin.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';

@Controller('admin')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('ADMIN')
export class AdminController {
  constructor(private adminService: AdminService) {}

  @Get('dashboard/analytics')
  getDashboardAnalytics() {
    return this.adminService.getDashboardAnalytics();
  }

  @Get('users')
  getAllUsers(
    @Query('page') page: string = '1',
    @Query('limit') limit: string = '20',
    @Query('role') role?: string,
    @Query('isActive') isActive?: string,
    @Query('search') search?: string,
  ) {
    return this.adminService.getAllUsers(parseInt(page), parseInt(limit), {
      role,
      isActive: isActive === 'true' ? true : isActive === 'false' ? false : undefined,
      search,
    });
  }

  @Get('users/:id')
  getUserById(@Param('id') id: string) {
    return this.adminService.getUserById(id);
  }

  @Put('users/:id/status')
  updateUserStatus(
    @Param('id') id: string,
    @Body() body: { isActive: boolean },
    @Request() req,
  ) {
    return this.adminService.updateUserStatus(id, body.isActive, req.user.id);
  }

  @Get('subadmins')
  getSubadminHierarchy() {
    return this.adminService.getSubadminHierarchy();
  }

  @Post('subadmins')
  createSubadmin(@Request() req, @Body() createDto: CreateSubadminDto) {
    return this.adminService.createSubadmin(req.user.id, createDto);
  }

  @Put('subadmins/:id')
  updateSubadmin(
    @Param('id') id: string,
    @Request() req,
    @Body() updateDto: UpdateSubadminDto,
  ) {
    return this.adminService.updateSubadmin(id, req.user.id, updateDto);
  }

  @Delete('subadmins/:id')
  deleteSubadmin(@Param('id') id: string, @Request() req) {
    return this.adminService.deleteSubadmin(id, req.user.id);
  }

  @Get('audit-logs')
  getAuditLogs(
    @Query('page') page: string = '1',
    @Query('limit') limit: string = '50',
    @Query('userId') userId?: string,
    @Query('action') action?: string,
    @Query('entityType') entityType?: string,
  ) {
    return this.adminService.getAuditLogs(parseInt(page), parseInt(limit), {
      userId,
      action,
      entityType,
    });
  }
}
