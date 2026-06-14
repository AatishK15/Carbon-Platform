import { NextResponse } from 'next/server';
import { headers } from 'next/headers';
import { EmissionService } from '@/application/services/emission.service';
import { summaryQuerySchema } from '@/application/validators';

export async function GET(request: Request) {
  try {
    const headersList = await headers();
    const userId = headersList.get('x-user-id');
    if (!userId) return NextResponse.json({ success: false, error: 'Not authenticated' }, { status: 401 });

    const { searchParams } = new URL(request.url);
    const query = summaryQuerySchema.safeParse(Object.fromEntries(searchParams));
    const period = query.success ? query.data.period : '30d';

    const summary = await EmissionService.getSummary(userId, period);
    return NextResponse.json({ success: true, data: summary });
  } catch (error) {
    return NextResponse.json({ success: false, error: 'Failed to get summary' }, { status: 500 });
  }
}
