import prisma from '@/infrastructure/database/prisma';
import type { InsightData } from '@/domain/entities';
import { getDateRange } from '@/lib/utils';

export class InsightsEngine {
  static async generateInsights(userId: string): Promise<InsightData[]> {
    const insights: InsightData[] = [];

    const { start: start30, end } = getDateRange('30d');
    const start60 = new Date(start30);
    start60.setDate(start60.getDate() - 30);

    // Get current and previous period emissions
    const [current, previous] = await Promise.all([
      prisma.emission.findMany({
        where: { userId, date: { gte: start30, lte: end } },
        orderBy: { date: 'asc' },
      }),
      prisma.emission.findMany({
        where: { userId, date: { gte: start60, lt: start30 } },
      }),
    ]);

    const currentTotal = current.reduce((sum, e) => sum + e.co2Amount, 0);
    const previousTotal = previous.reduce((sum, e) => sum + e.co2Amount, 0);

    // 1. Trend Analysis
    if (previousTotal > 0) {
      const changePercent = ((currentTotal - previousTotal) / previousTotal) * 100;
      if (changePercent < -10) {
        insights.push({
          type: 'trend',
          title: 'Emissions Declining',
          description: `Your carbon emissions dropped by ${Math.abs(changePercent).toFixed(1)}% compared to last month. Great progress!`,
          value: changePercent,
          unit: '%',
          severity: 'success',
          icon: 'TrendingDown',
        });
      } else if (changePercent > 10) {
        insights.push({
          type: 'trend',
          title: 'Emissions Rising',
          description: `Your carbon emissions increased by ${changePercent.toFixed(1)}% compared to last month. Consider reviewing your habits.`,
          value: changePercent,
          unit: '%',
          severity: 'warning',
          icon: 'TrendingUp',
        });
      } else {
        insights.push({
          type: 'trend',
          title: 'Emissions Stable',
          description: `Your emissions are relatively stable compared to last month (${changePercent > 0 ? '+' : ''}${changePercent.toFixed(1)}% change).`,
          value: changePercent,
          unit: '%',
          severity: 'info',
          icon: 'Minus',
        });
      }
    }

    // 2. Category Analysis
    const categoryTotals: Record<string, number> = {};
    current.forEach((e) => {
      categoryTotals[e.category] = (categoryTotals[e.category] || 0) + e.co2Amount;
    });

    const topCategory = Object.entries(categoryTotals).sort(([, a], [, b]) => b - a)[0];
    if (topCategory) {
      const percentage = currentTotal > 0 ? (topCategory[1] / currentTotal * 100).toFixed(0) : 0;
      const categoryLabels: Record<string, string> = {
        transport: 'Transportation',
        electricity: 'Electricity',
        food: 'Food & Diet',
        waste: 'Waste',
        lifestyle: 'Lifestyle',
      };
      insights.push({
        type: 'comparison',
        title: 'Biggest Impact Area',
        description: `${categoryLabels[topCategory[0]] || topCategory[0]} accounts for ${percentage}% of your emissions this month (${topCategory[1].toFixed(1)} kg CO₂e). Focus reductions here for maximum impact.`,
        value: topCategory[1],
        unit: 'kg CO₂e',
        severity: 'info',
        icon: 'BarChart3',
      });
    }

    // 3. Anomaly Detection
    if (current.length > 7) {
      const dailyTotals: Record<string, number> = {};
      current.forEach((e) => {
        const key = new Date(e.date).toISOString().split('T')[0];
        dailyTotals[key] = (dailyTotals[key] || 0) + e.co2Amount;
      });

      const values = Object.values(dailyTotals);
      const mean = values.reduce((a, b) => a + b, 0) / values.length;
      const stdDev = Math.sqrt(values.reduce((sum, v) => sum + Math.pow(v - mean, 2), 0) / values.length);

      const spikes = Object.entries(dailyTotals).filter(([, v]) => v > mean + 2 * stdDev);
      if (spikes.length > 0) {
        insights.push({
          type: 'anomaly',
          title: 'Unusual Emission Spikes',
          description: `${spikes.length} day(s) had unusually high emissions compared to your average. Check your activity log for ${spikes.map(([d]) => new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })).join(', ')}.`,
          severity: 'warning',
          icon: 'AlertTriangle',
        });
      }
    }

    // 4. Projection
    if (current.length > 0) {
      const daysInPeriod = 30;
      const daysCovered = new Set(current.map(e => new Date(e.date).toISOString().split('T')[0])).size;
      if (daysCovered > 3) {
        const dailyRate = currentTotal / daysCovered;
        const monthlyProjection = dailyRate * 30;
        const yearlyProjection = dailyRate * 365;

        insights.push({
          type: 'projection',
          title: 'Monthly Projection',
          description: `At your current pace, you'll emit approximately ${monthlyProjection.toFixed(1)} kg CO₂e this month and ${(yearlyProjection / 1000).toFixed(2)} tonnes CO₂e this year.`,
          value: monthlyProjection,
          unit: 'kg CO₂e/month',
          severity: monthlyProjection > (previousTotal || monthlyProjection) ? 'warning' : 'info',
          icon: 'Target',
        });
      }
    }

    // 5. Actionable Recommendation
    if (topCategory) {
      const tips: Record<string, string> = {
        transport: 'Consider cycling, carpooling, or using public transit for short trips. This could reduce your transport emissions by up to 40%.',
        electricity: 'Switch to LED bulbs, unplug devices when not in use, and consider a smart thermostat. Small changes can reduce electricity usage by 15-25%.',
        food: 'Try incorporating more plant-based meals. Reducing red meat consumption by half could cut your food emissions by up to 35%.',
        waste: 'Start composting organic waste and improve recycling habits. Proper waste management can reduce waste emissions by up to 50%.',
        lifestyle: 'Choose sustainable products, reduce online shopping returns, and support local businesses to lower your lifestyle footprint.',
      };

      insights.push({
        type: 'recommendation',
        title: 'Top Recommendation',
        description: tips[topCategory[0]] || 'Keep tracking your emissions daily to identify more reduction opportunities.',
        severity: 'success',
        icon: 'Lightbulb',
      });
    }

    // 6. Streak encouragement
    const user = await prisma.user.findUnique({ where: { id: userId }, select: { streak: true } });
    if (user && user.streak > 0) {
      insights.push({
        type: 'trend',
        title: `${user.streak}-Day Streak! 🔥`,
        description: `You've been tracking your emissions for ${user.streak} consecutive days. Keep it up to earn streak achievements!`,
        value: user.streak,
        unit: 'days',
        severity: 'success',
        icon: 'Flame',
      });
    }

    return insights;
  }
}
