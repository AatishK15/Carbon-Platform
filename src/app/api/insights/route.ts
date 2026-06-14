import { NextResponse } from 'next/server';
import { headers } from 'next/headers';
import { InsightsEngine } from '@/infrastructure/analytics/insights-engine';

export async function GET() {
  try {
    const headersList = await headers();
    const userId = headersList.get('x-user-id');
    if (!userId) return NextResponse.json({ success: false, error: 'Not authenticated' }, { status: 401 });

    const insights = await InsightsEngine.generateInsights(userId);
    return NextResponse.json({ success: true, data: insights });
  } catch (error) {
    return NextResponse.json({ success: false, error: 'Failed to generate insights' }, { status: 500 });
  }
}
