import { NextResponse } from 'next/server';
import { headers } from 'next/headers';
import { AuthService } from '@/application/services/auth.service';
import { updateProfileSchema, changePasswordSchema } from '@/application/validators';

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

export async function PUT(request: Request) {
  try {
    const headersList = await headers();
    const userId = headersList.get('x-user-id');
    if (!userId) {
      return NextResponse.json({ success: false, error: 'Not authenticated' }, { status: 401 });
    }

    const body = await request.json();

    // Handle password change
    if (body.currentPassword && body.newPassword) {
      const parsed = changePasswordSchema.safeParse(body);
      if (!parsed.success) {
        return NextResponse.json({ success: false, error: parsed.error.issues[0].message }, { status: 400 });
      }
      await AuthService.changePassword(userId, parsed.data.currentPassword, parsed.data.newPassword);
      return NextResponse.json({ success: true, message: 'Password changed successfully' });
    }

    // Handle profile update
    const parsed = updateProfileSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ success: false, error: parsed.error.issues[0].message }, { status: 400 });
    }

    const user = await AuthService.updateProfile(userId, parsed.data);
    return NextResponse.json({ success: true, data: user });
  } catch (error) {
    const msg = error instanceof Error ? error.message : 'Update failed';
    return NextResponse.json({ success: false, error: msg }, { status: 400 });
  }
}
