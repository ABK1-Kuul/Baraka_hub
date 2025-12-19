import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ForbiddenException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import * as argon2 from 'argon2';
import { CreateSubadminDto } from './dto/create-subadmin.dto';
import { UpdateSubadminDto } from './dto/update-subadmin.dto';
import { AuditService } from '../audit/audit.service';

@Injectable()
export class AdminService {
  constructor(
    private prisma: PrismaService,
    private auditService: AuditService,
  ) {}

  /**
   * Get dashboard analytics
   */
  async getDashboardAnalytics() {
    const [
      totalUsers,
      totalSubadmins,
      activeSubscriptions,
      totalPayments,
      totalForms,
      totalSubmissions,
      totalEvents,
      totalPosts,
      membersByRegion,
      formsByStatus,
      paymentsByProvider,
    ] = await Promise.all([
      this.prisma.user.count({ where: { role: { name: 'USER' } } }),
      this.prisma.user.count({ where: { role: { name: 'SUBADMIN' } } }),
      this.prisma.subscription.count({ where: { status: 'ACTIVE' } }),
      this.prisma.payment.count({ where: { status: 'COMPLETED' } }),
      this.prisma.form.count(),
      this.prisma.formSubmission.count(),
      this.prisma.event.count({ where: { isPublished: true } }),
      this.prisma.post.count({ where: { isPublished: true } }),
      this.getMembersByRegion(),
      this.getFormsByStatus(),
      this.getPaymentsByProvider(),
    ]);

    return {
      overview: {
        totalUsers,
        totalSubadmins,
        activeSubscriptions,
        totalPayments,
        totalForms,
        totalSubmissions,
        totalEvents,
        totalPosts,
      },
      membersByRegion,
      formsByStatus,
      paymentsByProvider,
    };
  }

  /**
   * Get members by region
   */
  private async getMembersByRegion() {
    const users = await this.prisma.user.findMany({
      where: {
        role: { name: 'USER' },
        assignedMosques: {
          some: {},
        },
      },
      include: {
        assignedMosques: {
          include: {
            mosque: {
              include: {
                region: true,
              },
            },
          },
        },
      },
    });

    const regionMap = new Map<string, number>();

    users.forEach((user) => {
      user.assignedMosques.forEach((assignment) => {
        const regionName = assignment.mosque.region?.name || 'Unknown';
        regionMap.set(regionName, (regionMap.get(regionName) || 0) + 1);
      });
    });

    return Array.from(regionMap.entries()).map(([region, count]) => ({
      region,
      count,
    }));
  }

  /**
   * Get forms by status
   */
  private async getFormsByStatus() {
    const [active, inactive, templates] = await Promise.all([
      this.prisma.form.count({ where: { isActive: true } }),
      this.prisma.form.count({ where: { isActive: false } }),
      this.prisma.form.count({ where: { isTemplate: true } }),
    ]);

    return { active, inactive, templates };
  }

  /**
   * Get payments by provider
   */
  private async getPaymentsByProvider() {
    const payments = await this.prisma.payment.groupBy({
      by: ['provider'],
      where: { status: 'COMPLETED' },
      _count: true,
      _sum: {
        amount: true,
      },
    });

    return payments.map((p) => ({
      provider: p.provider,
      count: p._count,
      totalAmount: p._sum.amount,
    }));
  }

  /**
   * Get all users with pagination and filters
   */
  async getAllUsers(
    page: number = 1,
    limit: number = 20,
    filters?: { role?: string; isActive?: boolean; search?: string },
  ) {
    const skip = (page - 1) * limit;
    const where: any = {};

    if (filters?.role) {
      where.role = { name: filters.role };
    }

    if (filters?.isActive !== undefined) {
      where.isActive = filters.isActive;
    }

    if (filters?.search) {
      where.OR = [
        { email: { contains: filters.search, mode: 'insensitive' } },
        { firstName: { contains: filters.search, mode: 'insensitive' } },
        { lastName: { contains: filters.search, mode: 'insensitive' } },
      ];
    }

    const [users, total] = await Promise.all([
      this.prisma.user.findMany({
        where,
        skip,
        take: limit,
        include: {
          role: true,
          subscription: true,
          _count: {
            select: {
              formSubmissions: true,
              posts: true,
            },
          },
        },
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.user.count({ where }),
    ]);

    return {
      data: users.map((user) => {
        const { passwordHash, ...userWithoutPassword } = user;
        return userWithoutPassword;
      }),
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  /**
   * Create subadmin
   */
  async createSubadmin(adminId: string, createDto: CreateSubadminDto) {
    // Check if user exists
    const existingUser = await this.prisma.user.findUnique({
      where: { email: createDto.email },
    });

    if (existingUser) {
      throw new BadRequestException('User with this email already exists');
    }

    // Get SUBADMIN role
    const subadminRole = await this.prisma.role.findUnique({
      where: { name: 'SUBADMIN' },
    });

    if (!subadminRole) {
      throw new BadRequestException('SUBADMIN role not found');
    }

    // Hash password
    const passwordHash = await argon2.hash(createDto.password);

    // Create user
    const user = await this.prisma.user.create({
      data: {
        email: createDto.email,
        passwordHash,
        firstName: createDto.firstName,
        lastName: createDto.lastName,
        phone: createDto.phone,
        roleId: subadminRole.id,
        isActive: true,
      },
      include: { role: true },
    });

    // Assign mosques
    if (createDto.mosqueIds && createDto.mosqueIds.length > 0) {
      await Promise.all(
        createDto.mosqueIds.map((mosqueId) =>
          this.prisma.mosqueAssignment.create({
            data: {
              userId: user.id,
              mosqueId,
              canCollectData: createDto.canCollectData || false,
              notes: createDto.notes,
            },
          }),
        ),
      );
    }

    // Audit log
    await this.auditService.log(
      'subadmin_created',
      'User',
      user.id,
      adminId,
      { email: user.email },
    );

    const { passwordHash: _, ...userWithoutPassword } = user;
    return userWithoutPassword;
  }

  /**
   * Update subadmin
   */
  async updateSubadmin(
    subadminId: string,
    adminId: string,
    updateDto: UpdateSubadminDto,
  ) {
    const user = await this.prisma.user.findUnique({
      where: { id: subadminId },
      include: { role: true },
    });

    if (!user) {
      throw new NotFoundException('Subadmin not found');
    }

    if (user.role.name !== 'SUBADMIN') {
      throw new BadRequestException('User is not a subadmin');
    }

    // Update user data
    const updateData: any = {};

    if (updateDto.email) updateData.email = updateDto.email;
    if (updateDto.firstName !== undefined) updateData.firstName = updateDto.firstName;
    if (updateDto.lastName !== undefined) updateData.lastName = updateDto.lastName;
    if (updateDto.phone !== undefined) updateData.phone = updateDto.phone;
    if (updateDto.isActive !== undefined) updateData.isActive = updateDto.isActive;

    const updatedUser = await this.prisma.user.update({
      where: { id: subadminId },
      data: updateData,
      include: { role: true },
    });

    // Update mosque assignments
    if (updateDto.mosqueIds) {
      // Delete existing assignments
      await this.prisma.mosqueAssignment.deleteMany({
        where: { userId: subadminId },
      });

      // Create new assignments
      if (updateDto.mosqueIds.length > 0) {
        await Promise.all(
          updateDto.mosqueIds.map((mosqueId) =>
            this.prisma.mosqueAssignment.create({
              data: {
                userId: subadminId,
                mosqueId,
                canCollectData: updateDto.canCollectData || false,
                notes: updateDto.notes,
              },
            }),
          ),
        );
      }
    } else if (updateDto.canCollectData !== undefined || updateDto.notes !== undefined) {
      // Update existing assignments
      await this.prisma.mosqueAssignment.updateMany({
        where: { userId: subadminId },
        data: {
          ...(updateDto.canCollectData !== undefined && { canCollectData: updateDto.canCollectData }),
          ...(updateDto.notes !== undefined && { notes: updateDto.notes }),
        },
      });
    }

    // Audit log
    await this.auditService.log(
      'subadmin_updated',
      'User',
      subadminId,
      adminId,
      {},
    );

    const { passwordHash: _, ...userWithoutPassword } = updatedUser;
    return userWithoutPassword;
  }

  /**
   * Delete subadmin
   */
  async deleteSubadmin(subadminId: string, adminId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: subadminId },
      include: { role: true },
    });

    if (!user) {
      throw new NotFoundException('Subadmin not found');
    }

    if (user.role.name !== 'SUBADMIN') {
      throw new BadRequestException('User is not a subadmin');
    }

    await this.prisma.user.delete({
      where: { id: subadminId },
    });

    // Audit log
    await this.auditService.log(
      'subadmin_deleted',
      'User',
      subadminId,
      adminId,
      {},
    );

    return { message: 'Subadmin deleted successfully' };
  }

  /**
   * Get subadmin hierarchy
   */
  async getSubadminHierarchy() {
    const subadmins = await this.prisma.user.findMany({
      where: { role: { name: 'SUBADMIN' } },
      include: {
        assignedMosques: {
          include: {
            mosque: {
              include: {
                region: {
                  include: {
                    parent: true,
                  },
                },
              },
            },
          },
        },
      },
    });

    return subadmins.map((subadmin) => {
      const { passwordHash, ...subadminWithoutPassword } = subadmin;
      return {
        ...subadminWithoutPassword,
        mosques: subadmin.assignedMosques.map((assignment) => ({
          ...assignment.mosque,
          canCollectData: assignment.canCollectData,
          notes: assignment.notes,
        })),
      };
    });
  }

  /**
   * Get audit logs
   */
  async getAuditLogs(
    page: number = 1,
    limit: number = 50,
    filters?: { userId?: string; action?: string; entityType?: string },
  ) {
    const skip = (page - 1) * limit;
    const where: any = {};

    if (filters?.userId) {
      where.userId = filters.userId;
    }

    if (filters?.action) {
      where.action = { contains: filters.action, mode: 'insensitive' };
    }

    if (filters?.entityType) {
      where.entityType = filters.entityType;
    }

    const [logs, total] = await Promise.all([
      this.prisma.auditLog.findMany({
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
      this.prisma.auditLog.count({ where }),
    ]);

    return {
      data: logs,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  /**
   * Get user by ID
   */
  async getUserById(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: {
        role: true,
        subscription: true,
        assignedMosques: {
          include: {
            mosque: {
              include: {
                region: true,
              },
            },
          },
        },
        _count: {
          select: {
            formSubmissions: true,
            posts: true,
            comments: true,
          },
        },
      },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    const { passwordHash, ...userWithoutPassword } = user;
    return userWithoutPassword;
  }

  /**
   * Update user status
   */
  async updateUserStatus(userId: string, isActive: boolean, adminId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    const updatedUser = await this.prisma.user.update({
      where: { id: userId },
      data: { isActive },
    });

    // Audit log
    await this.auditService.log(
      'user_status_updated',
      'User',
      userId,
      adminId,
      { isActive },
    );

    return updatedUser;
  }
}
