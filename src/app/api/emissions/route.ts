import { NextResponse } from 'next/server';
import { headers } from 'next/headers';
import { EmissionService } from '@/application/services/emission.service';
import { AchievementService } from '@/application/services/platform.service';
import { createEmissionSchema, emissionQuerySchema } from '@/application/validators';

export async function GET(request: Request) {
  try {
    const headersList = await headers();
    const userId = headersList.get('x-user-id');
    if (!userId) return NextResponse.json({ success: false, error: 'Not authenticated' }, { status: 401 });

    const { searchParams } = new URL(request.url);
    const query = emissionQuerySchema.safeParse(Object.fromEntries(searchParams));

    if (!query.success) {
      return NextResponse.json({ success: false, error: query.error.issues[0].message }, { status: 400 });
    }

    const result = await EmissionService.list(userId, query.data);
    return NextResponse.json({ success: true, data: result });
  } catch (error) {
    return NextResponse.json({ success: false, error: 'Failed to fetch emissions' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const headersList = await headers();
    const userId = headersList.get('x-user-id');
    if (!userId) return NextResponse.json({ success: false, error: 'Not authenticated' }, { status: 401 });

    const body = await request.json();
    const parsed = createEmissionSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json({ success: false, error: parsed.error.issues[0].message }, { status: 400 });
    }

    const emission = await EmissionService.create(userId, parsed.data);

    // Check for achievements after logging
    await AchievementService.checkAndAward(userId);

    return NextResponse.json({ success: true, data: emission, message: 'Emission logged successfully' }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ success: false, error: 'Failed to create emission' }, { status: 500 });
  }
}
