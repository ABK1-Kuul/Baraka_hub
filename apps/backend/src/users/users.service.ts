import { Injectable, ConflictException, UnauthorizedException, BadRequestException } from '@nestjs/common';
import * as argon2 from 'argon2';
import { PrismaService } from '../prisma/prisma.service';
import { RegisterDto } from '../auth/dto/register.dto';

@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService) {}

  async create(registerDto: RegisterDto) {
    // Check if user exists by phone
    const existingUser = await this.prisma.user.findUnique({
      where: { phone: registerDto.phone },
    });

    if (existingUser) {
      throw new ConflictException('User with this phone number already exists');
    }

    // Hash password
    const passwordHash = await argon2.hash(registerDto.password);

    // Get default role (FREE tier user)
    const defaultRole = await this.prisma.role.findUnique({
      where: { name: 'USER' },
    });

    if (!defaultRole) {
      throw new Error('Default USER role not found. Please run seed script.');
    }

    // Generate a unique email if not provided (using phone as base)
    let email = registerDto.email || `${registerDto.phone.replace(/\D/g, '')}@barakahub.local`;
    
    // Ensure email is unique
    let emailExists = await this.prisma.user.findUnique({ where: { email } });
    let counter = 1;
    while (emailExists) {
      email = `${registerDto.phone.replace(/\D/g, '')}${counter}@barakahub.local`;
      emailExists = await this.prisma.user.findUnique({ where: { email } });
      counter++;
    }

    // Create user
    const user = await this.prisma.user.create({
      data: {
        email,
        passwordHash,
        firstName: registerDto.firstName,
        lastName: registerDto.lastName,
        phone: registerDto.phone,
        phoneVerified: false,
        roleId: defaultRole.id,
      },
      include: { role: true },
    });

    // Create default FREE subscription
    await this.prisma.subscription.create({
      data: {
        userId: user.id,
        tier: 'FREE',
        status: 'ACTIVE',
      },
    });

    const { passwordHash: _, ...result } = user;
    return result;
  }

  async findOne(id: string) {
    return this.prisma.user.findUnique({
      where: { id },
      include: { role: true, subscription: true },
    });
  }

  async findByEmail(email: string) {
    return this.prisma.user.findUnique({
      where: { email },
      include: { role: true },
    });
  }

  async findByPhone(phone: string) {
    return this.prisma.user.findUnique({
      where: { phone },
      include: { role: true },
    });
  }

  async getProfile(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: { 
        role: true,
        subscription: true,
      },
    });

    if (!user) {
      throw new Error('User not found');
    }

    const { passwordHash, ...result } = user;
    return result;
  }

  async updateProfile(userId: string, updateDto: { firstName?: string; lastName?: string; phone?: string }) {
    // Check if phone is being updated and if it's already taken
    if (updateDto.phone) {
      const existingUser = await this.prisma.user.findUnique({
        where: { phone: updateDto.phone },
      });

      if (existingUser && existingUser.id !== userId) {
        throw new ConflictException('Phone number already in use');
      }
    }

    const updatedUser = await this.prisma.user.update({
      where: { id: userId },
      data: {
        ...(updateDto.firstName !== undefined && { firstName: updateDto.firstName }),
        ...(updateDto.lastName !== undefined && { lastName: updateDto.lastName }),
        ...(updateDto.phone !== undefined && { phone: updateDto.phone }),
      },
      include: { role: true },
    });

    const { passwordHash, ...result } = updatedUser;
    return result;
  }

  async changePassword(userId: string, changePasswordDto: { currentPassword: string; newPassword: string }) {
    // Get user with password hash
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new UnauthorizedException('User not found');
    }

    // Verify current password
    const isCurrentPasswordValid = await argon2.verify(user.passwordHash, changePasswordDto.currentPassword);
    if (!isCurrentPasswordValid) {
      throw new UnauthorizedException('Current password is incorrect');
    }

    // Validate new password
    if (changePasswordDto.newPassword.length < 8) {
      throw new BadRequestException('New password must be at least 8 characters long');
    }

    // Hash new password
    const newPasswordHash = await argon2.hash(changePasswordDto.newPassword);

    // Update password
    await this.prisma.user.update({
      where: { id: userId },
      data: { passwordHash: newPasswordHash },
    });

    return { message: 'Password changed successfully' };
  }
}

