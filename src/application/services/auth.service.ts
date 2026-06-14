import prisma from '@/infrastructure/database/prisma';
import { hashPassword, verifyPassword } from '@/infrastructure/auth/hash';
import { signToken } from '@/infrastructure/auth/jwt';
import type { UserPublic } from '@/domain/entities';
import type { RegisterInput, LoginInput } from '@/application/validators';

export class AuthService {
  static async register(input: RegisterInput): Promise<{ user: UserPublic; token: string }> {
    const existing = await prisma.user.findUnique({ where: { email: input.email } });
    if (existing) {
      throw new Error('An account with this email already exists');
    }

    const passwordHash = await hashPassword(input.password);
    const user = await prisma.user.create({
      data: {
        email: input.email,
        name: input.name,
        passwordHash,
        role: 'USER',
      },
    });

    const token = await signToken({
      userId: user.id,
      email: user.email,
      role: user.role,
    });

    return {
      user: this.toPublicUser(user),
      token,
    };
  }

  static async login(input: LoginInput): Promise<{ user: UserPublic; token: string }> {
    const user = await prisma.user.findUnique({ where: { email: input.email } });
    if (!user || !user.isActive) {
      throw new Error('Invalid email or password');
    }

    const valid = await verifyPassword(input.password, user.passwordHash);
    if (!valid) {
      throw new Error('Invalid email or password');
    }

    const token = await signToken({
      userId: user.id,
      email: user.email,
      role: user.role,
    });

    return {
      user: this.toPublicUser(user),
      token,
    };
  }

  static async getCurrentUser(userId: string): Promise<UserPublic | null> {
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user || !user.isActive) return null;
    return this.toPublicUser(user);
  }

  static async updateProfile(userId: string, data: { name?: string; avatarUrl?: string | null }): Promise<UserPublic> {
    const user = await prisma.user.update({
      where: { id: userId },
      data,
    });
    return this.toPublicUser(user);
  }

  static async changePassword(userId: string, currentPassword: string, newPassword: string): Promise<void> {
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new Error('User not found');

    const valid = await verifyPassword(currentPassword, user.passwordHash);
    if (!valid) throw new Error('Current password is incorrect');

    const passwordHash = await hashPassword(newPassword);
    await prisma.user.update({
      where: { id: userId },
      data: { passwordHash },
    });
  }

  private static toPublicUser(user: {
    id: string; email: string; name: string; role: string;
    avatarUrl: string | null; totalEmissions: number; streak: number;
    points: number; createdAt: Date;
  }): UserPublic {
    return {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role as 'USER' | 'ADMIN',
      avatarUrl: user.avatarUrl,
      totalEmissions: user.totalEmissions,
      streak: user.streak,
      points: user.points,
      createdAt: user.createdAt,
    };
  }
}
