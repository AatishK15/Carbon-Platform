import { NextResponse } from 'next/server';
import { headers } from 'next/headers';
import { RecommendationService } from '@/application/services/platform.service';

export async function GET() {
  try {
    const headersList = await headers();
    const userId = headersList.get('x-user-id');
    if (!userId) return NextResponse.json({ success: false, error: 'Not authenticated' }, { status: 401 });

    const tips = await RecommendationService.getPersonalized(userId);
    return NextResponse.json({ success: true, data: tips });
  } catch (error) {
    return NextResponse.json({ success: false, error: 'Failed to get recommendations' }, { status: 500 });
  }
}
