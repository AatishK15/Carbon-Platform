import { NextResponse } from 'next/server';
import { headers } from 'next/headers';
import { GoalService } from '@/application/services/platform.service';
import { createGoalSchema } from '@/application/validators';

export async function GET() {
  try {
    const headersList = await headers();
    const userId = headersList.get('x-user-id');
    if (!userId) return NextResponse.json({ success: false, error: 'Not authenticated' }, { status: 401 });

    const goals = await GoalService.list(userId);

    // Get progress for active goals
    const goalsWithProgress = await Promise.all(
      goals.map(async (goal) => {
        if (goal.status === 'active') {
          try {
            const progress = await GoalService.getProgress(userId, goal.id);
            return { ...goal, progress: progress.progress, isOnTrack: progress.isOnTrack, currentEmissions: progress.currentEmissions };
          } catch {
            return { ...goal, progress: 0, isOnTrack: true, currentEmissions: 0 };
          }
        }
        return { ...goal, progress: goal.status === 'completed' ? 100 : 0, isOnTrack: goal.status === 'completed', currentEmissions: 0 };
      })
    );

    return NextResponse.json({ success: true, data: goalsWithProgress });
  } catch (error) {
    return NextResponse.json({ success: false, error: 'Failed to fetch goals' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const headersList = await headers();
    const userId = headersList.get('x-user-id');
    if (!userId) return NextResponse.json({ success: false, error: 'Not authenticated' }, { status: 401 });

    const body = await request.json();
    const parsed = createGoalSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ success: false, error: parsed.error.errors[0].message }, { status: 400 });
    }

    const goal = await GoalService.create(userId, parsed.data);
    return NextResponse.json({ success: true, data: goal, message: 'Goal created successfully' }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ success: false, error: 'Failed to create goal' }, { status: 500 });
  }
}
