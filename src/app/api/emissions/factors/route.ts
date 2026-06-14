import { NextResponse } from 'next/server';
import { EmissionService } from '@/application/services/emission.service';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const category = searchParams.get('category') || undefined;
    const factors = await EmissionService.getFactors(category);
    return NextResponse.json({ success: true, data: factors });
  } catch (error) {
    return NextResponse.json({ success: false, error: 'Failed to get factors' }, { status: 500 });
  }
}
