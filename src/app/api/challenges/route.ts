import { NextResponse } from 'next/server';
import { headers } from 'next/headers';
import { ChallengeService } from '@/application/services/platform.service';

export async function GET() {
  try {
    const headersList = await headers();
    const userId = headersList.get('x-user-id');
    if (!userId) return NextResponse.json({ success: false, error: 'Not authenticated' }, { status: 401 });

    const [challenges, userChallenges] = await Promise.all([
      ChallengeService.listActive(),
      ChallengeService.getUserChallenges(userId),
    ]);

    const joinedIds = new Set(userChallenges.map(c => c.challengeId));
    const data = challenges.map(c => ({
      ...c,
      participantCount: c.participants.length,
      participants: undefined,
      isJoined: joinedIds.has(c.id),
      userStatus: userChallenges.find(uc => uc.challengeId === c.id)?.status || null,
      userProgress: userChallenges.find(uc => uc.challengeId === c.id)?.progress || 0,
    }));

    return NextResponse.json({ success: true, data });
  } catch (error) {
    return NextResponse.json({ success: false, error: 'Failed to fetch challenges' }, { status: 500 });
  }
}
