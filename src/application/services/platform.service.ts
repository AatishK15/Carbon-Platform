import prisma from '@/infrastructure/database/prisma';
import type { CreateGoalInput, UpdateGoalInput } from '@/application/validators';

export class GoalService {
  static async create(userId: string, input: CreateGoalInput) {
    return prisma.goal.create({
      data: {
        userId,
        title: input.title,
        description: input.description || null,
        targetReduction: input.targetReduction,
        baselineEmission: input.baselineEmission,
        period: input.period,
        startDate: new Date(input.startDate),
        endDate: new Date(input.endDate),
        status: 'active',
      },
    });
  }

  static async list(userId: string) {
    return prisma.goal.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });
  }

  static async getById(id: string, userId: string) {
    return prisma.goal.findFirst({ where: { id, userId } });
  }

  static async update(id: string, userId: string, input: UpdateGoalInput) {
    const existing = await prisma.goal.findFirst({ where: { id, userId } });
    if (!existing) throw new Error('Goal not found');
    return prisma.goal.update({ where: { id }, data: input });
  }

  static async delete(id: string, userId: string) {
    const existing = await prisma.goal.findFirst({ where: { id, userId } });
    if (!existing) throw new Error('Goal not found');
    return prisma.goal.delete({ where: { id } });
  }

  static async getProgress(userId: string, goalId: string) {
    const goal = await prisma.goal.findFirst({ where: { id: goalId, userId } });
    if (!goal) throw new Error('Goal not found');

    const currentEmissions = await prisma.emission.aggregate({
      where: {
        userId,
        date: { gte: goal.startDate, lte: goal.endDate },
      },
      _sum: { co2Amount: true },
    });

    const currentTotal = currentEmissions._sum.co2Amount || 0;
    const targetTotal = goal.baselineEmission * (1 - goal.targetReduction / 100);
    const progress = goal.baselineEmission > 0
      ? Math.max(0, Math.min(100, ((goal.baselineEmission - currentTotal) / (goal.baselineEmission - targetTotal)) * 100))
      : 0;

    return {
      goal,
      currentEmissions: currentTotal,
      targetEmissions: targetTotal,
      progress: Math.round(progress * 10) / 10,
      isOnTrack: currentTotal <= targetTotal,
    };
  }
}

export class ChallengeService {
  static async listActive() {
    return prisma.challenge.findMany({
      where: { isActive: true, endDate: { gte: new Date() } },
      orderBy: { startDate: 'desc' },
      include: {
        participants: { select: { id: true } },
      },
    });
  }

  static async join(userId: string, challengeId: string) {
    const challenge = await prisma.challenge.findUnique({ where: { id: challengeId } });
    if (!challenge || !challenge.isActive) throw new Error('Challenge not found or inactive');

    const existing = await prisma.challengeParticipant.findUnique({
      where: { userId_challengeId: { userId, challengeId } },
    });
    if (existing) throw new Error('Already joined this challenge');

    return prisma.challengeParticipant.create({
      data: { userId, challengeId, status: 'active', progress: 0 },
    });
  }

  static async getUserChallenges(userId: string) {
    return prisma.challengeParticipant.findMany({
      where: { userId },
      include: { challenge: true },
      orderBy: { joinedAt: 'desc' },
    });
  }

  static async updateProgress(userId: string, challengeId: string, progress: number) {
    const participant = await prisma.challengeParticipant.findUnique({
      where: { userId_challengeId: { userId, challengeId } },
    });
    if (!participant) throw new Error('Not participating in this challenge');

    const data: Record<string, unknown> = { progress: Math.min(100, progress) };
    if (progress >= 100) {
      data.status = 'completed';
      data.completedAt = new Date();

      // Award points
      const challenge = await prisma.challenge.findUnique({ where: { id: challengeId } });
      if (challenge) {
        await prisma.user.update({
          where: { id: userId },
          data: { points: { increment: challenge.points } },
        });
      }
    }

    return prisma.challengeParticipant.update({
      where: { userId_challengeId: { userId, challengeId } },
      data,
    });
  }
}

export class AchievementService {
  static async getUserAchievements(userId: string) {
    return prisma.achievement.findMany({
      where: { userId },
      orderBy: { earnedAt: 'desc' },
    });
  }

  static async checkAndAward(userId: string) {
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) return [];

    const existingTypes = (await prisma.achievement.findMany({
      where: { userId },
      select: { type: true },
    })).map(a => a.type);

    const newAchievements: { type: string; title: string; description: string; icon: string; points: number }[] = [];

    // First log
    if (!existingTypes.includes('first_log')) {
      const count = await prisma.emission.count({ where: { userId } });
      if (count >= 1) {
        newAchievements.push({
          type: 'first_log', title: 'First Step',
          description: 'Logged your first carbon emission', icon: '🌱', points: 10,
        });
      }
    }

    // Streak 7
    if (!existingTypes.includes('streak_7') && user.streak >= 7) {
      newAchievements.push({
        type: 'streak_7', title: 'Week Warrior',
        description: 'Maintained a 7-day logging streak', icon: '🔥', points: 50,
      });
    }

    // Streak 30
    if (!existingTypes.includes('streak_30') && user.streak >= 30) {
      newAchievements.push({
        type: 'streak_30', title: 'Monthly Master',
        description: 'Maintained a 30-day logging streak', icon: '⚡', points: 200,
      });
    }

    // Data driven - 500+ entries
    if (!existingTypes.includes('data_driven')) {
      const count = await prisma.emission.count({ where: { userId } });
      if (count >= 500) {
        newAchievements.push({
          type: 'data_driven', title: 'Data Driven',
          description: 'Logged 500+ emission entries', icon: '📊', points: 250,
        });
      }
    }

    // Challenge complete
    if (!existingTypes.includes('challenge_complete')) {
      const completed = await prisma.challengeParticipant.count({
        where: { userId, status: 'completed' },
      });
      if (completed >= 1) {
        newAchievements.push({
          type: 'challenge_complete', title: 'Challenge Accepted',
          description: 'Completed your first sustainability challenge', icon: '🎯', points: 75,
        });
      }
    }

    // Goal setter - completed 5 goals
    if (!existingTypes.includes('goal_setter')) {
      const completed = await prisma.goal.count({
        where: { userId, status: 'completed' },
      });
      if (completed >= 5) {
        newAchievements.push({
          type: 'goal_setter', title: 'Goal Setter',
          description: 'Completed 5 carbon reduction goals', icon: '🎯', points: 200,
        });
      }
    }

    // Create achievements and notifications
    for (const achievement of newAchievements) {
      await prisma.achievement.create({
        data: { userId, ...achievement },
      });
      await prisma.notification.create({
        data: {
          userId,
          type: 'achievement',
          title: `Achievement Unlocked: ${achievement.title}`,
          message: `${achievement.description}. You earned ${achievement.points} points!`,
          actionUrl: '/achievements',
        },
      });
      await prisma.user.update({
        where: { id: userId },
        data: { points: { increment: achievement.points } },
      });
    }

    return newAchievements;
  }
}

export class LeaderboardService {
  static async getLeaderboard(period: string = 'all', limit: number = 20) {
    const users = await prisma.user.findMany({
      where: { isActive: true, role: 'USER' },
      orderBy: { points: 'desc' },
      take: limit,
      select: {
        id: true,
        name: true,
        avatarUrl: true,
        totalEmissions: true,
        points: true,
        streak: true,
      },
    });

    return users.map((user, index) => ({
      rank: index + 1,
      userId: user.id,
      name: user.name,
      avatarUrl: user.avatarUrl,
      totalReduction: 0, // Would compute from historical data
      points: user.points,
      streak: user.streak,
    }));
  }
}

export class NotificationService {
  static async list(userId: string) {
    return prisma.notification.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      take: 50,
    });
  }

  static async getUnreadCount(userId: string) {
    return prisma.notification.count({
      where: { userId, isRead: false },
    });
  }

  static async markAsRead(userId: string, notificationId?: string) {
    if (notificationId) {
      return prisma.notification.updateMany({
        where: { id: notificationId, userId },
        data: { isRead: true },
      });
    }
    return prisma.notification.updateMany({
      where: { userId, isRead: false },
      data: { isRead: true },
    });
  }

  static async create(userId: string, data: {
    type: string;
    title: string;
    message: string;
    actionUrl?: string;
  }) {
    return prisma.notification.create({
      data: { userId, ...data },
    });
  }
}

export class RecommendationService {
  static async getPersonalized(userId: string) {
    // Get user's emission pattern
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const emissions = await prisma.emission.findMany({
      where: { userId, date: { gte: thirtyDaysAgo } },
    });

    // Find top category
    const categoryTotals: Record<string, number> = {};
    emissions.forEach((e) => {
      categoryTotals[e.category] = (categoryTotals[e.category] || 0) + e.co2Amount;
    });

    const topCategory = Object.entries(categoryTotals)
      .sort(([, a], [, b]) => b - a)
      .map(([cat]) => cat)[0];

    // Get tips, prioritizing user's highest emission category
    const tips = await prisma.tip.findMany({
      where: { isActive: true },
      orderBy: { potentialSaving: 'desc' },
    });

    // Sort: category-matched first, then by potential saving
    return tips.sort((a, b) => {
      if (a.category === topCategory && b.category !== topCategory) return -1;
      if (b.category === topCategory && a.category !== topCategory) return 1;
      return b.potentialSaving - a.potentialSaving;
    });
  }
}

export class OffsetService {
  static async list(category?: string) {
    const where: Record<string, unknown> = { isActive: true };
    if (category) where.category = category;
    return prisma.offsetProject.findMany({
      where,
      orderBy: { rating: 'desc' },
    });
  }
}
