import { NextResponse } from 'next/server';
import { headers } from 'next/headers';
import { NotificationService } from '@/application/services/platform.service';

export async function GET() {
  try {
    const headersList = await headers();
    const userId = headersList.get('x-user-id');
    if (!userId) return NextResponse.json({ success: false, error: 'Not authenticated' }, { status: 401 });

    const [notifications, unreadCount] = await Promise.all([
      NotificationService.list(userId),
      NotificationService.getUnreadCount(userId),
    ]);

    return NextResponse.json({ success: true, data: { notifications, unreadCount } });
  } catch (error) {
    return NextResponse.json({ success: false, error: 'Failed to fetch notifications' }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  try {
    const headersList = await headers();
    const userId = headersList.get('x-user-id');
    if (!userId) return NextResponse.json({ success: false, error: 'Not authenticated' }, { status: 401 });

    const body = await request.json().catch(() => ({}));
    const notificationId = body.notificationId;

    await NotificationService.markAsRead(userId, notificationId);
    return NextResponse.json({ success: true, message: 'Marked as read' });
  } catch (error) {
    return NextResponse.json({ success: false, error: 'Failed to update notifications' }, { status: 500 });
  }
}
