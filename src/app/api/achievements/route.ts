import { NextResponse } from 'next/server';
import { headers } from 'next/headers';
import { AchievementService } from '@/application/services/platform.service';
import { ACHIEVEMENT_DEFINITIONS } from '@/domain/entities';

export async function GET() {
  try {
    const headersList = await headers();
    const userId = headersList.get('x-user-id');
    if (!userId) return NextResponse.json({ success: false, error: 'Not authenticated' }, { status: 401 });

    const earned = await AchievementService.getUserAchievements(userId);
    const earnedTypes = new Set(earned.map(a => a.type));

    const all = Object.entries(ACHIEVEMENT_DEFINITIONS).map(([type, def]) => ({
      type,
      ...def,
      earned: earnedTypes.has(type),
      earnedAt: earned.find(a => a.type === type)?.earnedAt || null,
    }));

    return NextResponse.json({ success: true, data: { earned, all } });
  } catch (error) {
    return NextResponse.json({ success: false, error: 'Failed to get achievements' }, { status: 500 });
  }
}
