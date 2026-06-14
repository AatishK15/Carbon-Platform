import { NextResponse } from 'next/server';
import { LeaderboardService } from '@/application/services/platform.service';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const period = searchParams.get('period') || 'all';
    const limit = parseInt(searchParams.get('limit') || '20');
    const leaderboard = await LeaderboardService.getLeaderboard(period, limit);
    return NextResponse.json({ success: true, data: leaderboard });
  } catch (error) {
    return NextResponse.json({ success: false, error: 'Failed to get leaderboard' }, { status: 500 });
  }
}
