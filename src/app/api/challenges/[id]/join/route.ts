import { NextResponse } from 'next/server';
import { headers } from 'next/headers';
import { ChallengeService } from '@/application/services/platform.service';

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const headersList = await headers();
    const userId = headersList.get('x-user-id');
    if (!userId) return NextResponse.json({ success: false, error: 'Not authenticated' }, { status: 401 });

    const { id } = await params;
    const participation = await ChallengeService.join(userId, id);
    return NextResponse.json({ success: true, data: participation, message: 'Joined challenge!' }, { status: 201 });
  } catch (error) {
    const msg = error instanceof Error ? error.message : 'Failed to join challenge';
    return NextResponse.json({ success: false, error: msg }, { status: 400 });
  }
}
