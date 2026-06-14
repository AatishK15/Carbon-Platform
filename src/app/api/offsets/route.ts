import { NextResponse } from 'next/server';
import { headers } from 'next/headers';
import { OffsetService } from '@/application/services/platform.service';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const category = searchParams.get('category') || undefined;
    const projects = await OffsetService.list(category);
    return NextResponse.json({ success: true, data: projects });
  } catch (error) {
    return NextResponse.json({ success: false, error: 'Failed to fetch offsets' }, { status: 500 });
  }
}
