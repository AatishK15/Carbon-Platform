import { NextResponse } from 'next/server';
import { headers } from 'next/headers';
import { GoalService } from '@/application/services/platform.service';
import { updateGoalSchema } from '@/application/validators';

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const headersList = await headers();
    const userId = headersList.get('x-user-id');
    if (!userId) return NextResponse.json({ success: false, error: 'Not authenticated' }, { status: 401 });
    const { id } = await params;
    const goal = await GoalService.getById(id, userId);
    if (!goal) return NextResponse.json({ success: false, error: 'Goal not found' }, { status: 404 });
    return NextResponse.json({ success: true, data: goal });
  } catch (error) {
    return NextResponse.json({ success: false, error: 'Failed to fetch goal' }, { status: 500 });
  }
}

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const headersList = await headers();
    const userId = headersList.get('x-user-id');
    if (!userId) return NextResponse.json({ success: false, error: 'Not authenticated' }, { status: 401 });
    const { id } = await params;
    const body = await request.json();
    const parsed = updateGoalSchema.safeParse(body);
    if (!parsed.success) return NextResponse.json({ success: false, error: parsed.error.errors[0].message }, { status: 400 });
    const goal = await GoalService.update(id, userId, parsed.data);
    return NextResponse.json({ success: true, data: goal });
  } catch (error) {
    const msg = error instanceof Error ? error.message : 'Failed to update goal';
    return NextResponse.json({ success: false, error: msg }, { status: 400 });
  }
}

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const headersList = await headers();
    const userId = headersList.get('x-user-id');
    if (!userId) return NextResponse.json({ success: false, error: 'Not authenticated' }, { status: 401 });
    const { id } = await params;
    await GoalService.delete(id, userId);
    return NextResponse.json({ success: true, message: 'Goal deleted' });
  } catch (error) {
    const msg = error instanceof Error ? error.message : 'Failed to delete goal';
    return NextResponse.json({ success: false, error: msg }, { status: 400 });
  }
}
