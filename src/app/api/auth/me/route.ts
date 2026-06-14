import { NextResponse } from 'next/server';
import { headers } from 'next/headers';
import { AuthService } from '@/application/services/auth.service';

export async function GET() {
  try {
    const headersList = await headers();
    const userId = headersList.get('x-user-id');
    if (!userId) {
      return NextResponse.json({ success: false, error: 'Not authenticated' }, { status: 401 });
    }

    const user = await AuthService.getCurrentUser(userId);
    if (!user) {
      return NextResponse.json({ success: false, error: 'User not found' }, { status: 404 });
    }

    return NextResponse.json({ success: true, data: { user } });
  } catch (error) {
    return NextResponse.json({ success: false, error: 'Failed to get user' }, { status: 500 });
  }
}
