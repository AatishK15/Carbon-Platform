import prisma from '@/infrastructure/database/prisma';
import type { CreateEmissionInput, EmissionQueryInput } from '@/application/validators';
import type { EmissionSummary, CategoryBreakdown, PeriodDataPoint, EmissionCategory } from '@/domain/entities';
import { CATEGORY_COLORS } from '@/domain/entities';
import { getDateRange, formatDateShort, getDaysBetween } from '@/lib/utils';

export class EmissionService {
  static async create(userId: string, input: CreateEmissionInput) {
    const emission = await prisma.emission.create({
      data: {
        userId,
        category: input.category,
        subcategory: input.subcategory,
        quantity: input.quantity,
        unit: input.unit,
        co2Amount: input.co2Amount,
        factorId: input.factorId || null,
        notes: input.notes || null,
        date: new Date(input.date),
      },
    });

    // Update user total emissions
    await prisma.user.update({
      where: { id: userId },
      data: { totalEmissions: { increment: input.co2Amount } },
    });

    // Update streak
    await this.updateStreak(userId);

    return emission;
  }

  static async getById(id: string, userId: string) {
    return prisma.emission.findFirst({
      where: { id, userId },
      include: { factor: true },
    });
  }

  static async list(userId: string, query: EmissionQueryInput) {
    const { page, pageSize, category, startDate, endDate, sortBy, sortOrder } = query;
    const skip = (page - 1) * pageSize;

    const where: Record<string, unknown> = { userId };
    if (category) where.category = category;
    if (startDate || endDate) {
      where.date = {};
      if (startDate) (where.date as Record<string, unknown>).gte = new Date(startDate);
      if (endDate) (where.date as Record<string, unknown>).lte = new Date(endDate);
    }

    const [items, total] = await Promise.all([
      prisma.emission.findMany({
        where,
        orderBy: { [sortBy]: sortOrder },
        skip,
        take: pageSize,
        include: { factor: true },
      }),
      prisma.emission.count({ where }),
    ]);

    return {
      items,
      total,
      page,
      pageSize,
      totalPages: Math.ceil(total / pageSize),
    };
  }

  static async update(id: string, userId: string, input: Partial<CreateEmissionInput>) {
    const existing = await prisma.emission.findFirst({ where: { id, userId } });
    if (!existing) throw new Error('Emission not found');

    const data: Record<string, unknown> = {};
    if (input.category) data.category = input.category;
    if (input.subcategory) data.subcategory = input.subcategory;
    if (input.quantity !== undefined) data.quantity = input.quantity;
    if (input.unit) data.unit = input.unit;
    if (input.co2Amount !== undefined) {
      data.co2Amount = input.co2Amount;
      // Update user total
      const diff = input.co2Amount - existing.co2Amount;
      await prisma.user.update({
        where: { id: userId },
        data: { totalEmissions: { increment: diff } },
      });
    }
    if (input.factorId !== undefined) data.factorId = input.factorId;
    if (input.notes !== undefined) data.notes = input.notes;
    if (input.date) data.date = new Date(input.date);

    return prisma.emission.update({ where: { id }, data });
  }

  static async delete(id: string, userId: string) {
    const existing = await prisma.emission.findFirst({ where: { id, userId } });
    if (!existing) throw new Error('Emission not found');

    await prisma.user.update({
      where: { id: userId },
      data: { totalEmissions: { decrement: existing.co2Amount } },
    });

    return prisma.emission.delete({ where: { id } });
  }

  static async getSummary(userId: string, period: string): Promise<EmissionSummary> {
    const { start, end } = getDateRange(period);

    // Current period emissions
    const currentEmissions = await prisma.emission.findMany({
      where: {
        userId,
        date: { gte: start, lte: end },
      },
    });

    // Previous period
    const daysDiff = getDaysBetween(start, end);
    const prevStart = new Date(start);
    prevStart.setDate(prevStart.getDate() - daysDiff);
    const prevEmissions = await prisma.emission.findMany({
      where: {
        userId,
        date: { gte: prevStart, lt: start },
      },
    });

    // Total all-time
    const user = await prisma.user.findUnique({ where: { id: userId } });
    const totalEmissions = user?.totalEmissions || 0;

    // Current period total
    const periodEmissions = currentEmissions.reduce((sum, e) => sum + e.co2Amount, 0);
    const previousPeriodEmissions = prevEmissions.reduce((sum, e) => sum + e.co2Amount, 0);

    // Change percentage
    const changePercent = previousPeriodEmissions > 0
      ? ((periodEmissions - previousPeriodEmissions) / previousPeriodEmissions) * 100
      : 0;

    // Daily average
    const dailyAverage = daysDiff > 0 ? periodEmissions / daysDiff : 0;

    // Category breakdown
    const categoryMap: Record<string, number> = {};
    currentEmissions.forEach((e) => {
      categoryMap[e.category] = (categoryMap[e.category] || 0) + e.co2Amount;
    });

    const categoryBreakdown: CategoryBreakdown[] = Object.entries(categoryMap)
      .map(([category, amount]) => ({
        category: category as EmissionCategory,
        amount,
        percentage: periodEmissions > 0 ? (amount / periodEmissions) * 100 : 0,
        color: CATEGORY_COLORS[category as EmissionCategory] || '#6b7280',
      }))
      .sort((a, b) => b.amount - a.amount);

    // Period data for charts
    const periodData = this.aggregateByPeriod(currentEmissions, period);

    return {
      totalEmissions,
      periodEmissions,
      previousPeriodEmissions,
      changePercent,
      dailyAverage,
      categoryBreakdown,
      periodData,
    };
  }

  static async getFactors(category?: string) {
    const where: Record<string, unknown> = { isActive: true };
    if (category) where.category = category;
    return prisma.emissionFactor.findMany({
      where,
      orderBy: [{ category: 'asc' }, { subcategory: 'asc' }, { label: 'asc' }],
    });
  }

  private static aggregateByPeriod(
    emissions: { date: Date; co2Amount: number }[],
    period: string
  ): PeriodDataPoint[] {
    const grouped: Record<string, number> = {};

    emissions.forEach((e) => {
      let key: string;
      const d = new Date(e.date);
      if (period === '7d') {
        key = d.toISOString().split('T')[0];
      } else if (period === '30d') {
        key = d.toISOString().split('T')[0];
      } else if (period === '90d') {
        // Group by week
        const weekStart = new Date(d);
        weekStart.setDate(weekStart.getDate() - weekStart.getDay());
        key = weekStart.toISOString().split('T')[0];
      } else {
        // Group by month
        key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      }
      grouped[key] = (grouped[key] || 0) + e.co2Amount;
    });

    return Object.entries(grouped)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([date, amount]) => ({
        label: formatDateShort(new Date(date)),
        date,
        amount: Math.round(amount * 100) / 100,
      }));
  }

  private static async updateStreak(userId: string) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    const yesterdayEntries = await prisma.emission.count({
      where: {
        userId,
        date: { gte: yesterday, lt: today },
      },
    });

    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) return;

    if (yesterdayEntries > 0) {
      await prisma.user.update({
        where: { id: userId },
        data: { streak: user.streak + 1 },
      });
    } else {
      const todayEntries = await prisma.emission.count({
        where: {
          userId,
          date: { gte: today },
        },
      });
      if (todayEntries <= 1) {
        // First entry today, start or continue streak
        await prisma.user.update({
          where: { id: userId },
          data: { streak: 1 },
        });
      }
    }
  }
}
