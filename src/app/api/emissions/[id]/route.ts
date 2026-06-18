import { NextResponse } from 'next/server';
import { headers } from 'next/headers';
import { EmissionService } from '@/application/services/emission.service';
import { updateEmissionSchema } from '@/application/validators';

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const headersList = await headers();
    const userId = headersList.get('x-user-id');
    if (!userId) return NextResponse.json({ success: false, error: 'Not authenticated' }, { status: 401 });

    const { id } = await params;
    const emission = await EmissionService.getById(id, userId);
    if (!emission) return NextResponse.json({ success: false, error: 'Emission not found' }, { status: 404 });

    return NextResponse.json({ success: true, data: emission });
  } catch (error) {
    return NextResponse.json({ success: false, error: 'Failed to fetch emission' }, { status: 500 });
  }
}

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const headersList = await headers();
    const userId = headersList.get('x-user-id');
    if (!userId) return NextResponse.json({ success: false, error: 'Not authenticated' }, { status: 401 });

    const { id } = await params;
    const body = await request.json();
    const parsed = updateEmissionSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json({ success: false, error: parsed.error.issues[0].message }, { status: 400 });
    }

    const emission = await EmissionService.update(id, userId, parsed.data);
    return NextResponse.json({ success: true, data: emission });
  } catch (error) {
    const msg = error instanceof Error ? error.message : 'Failed to update emission';
    return NextResponse.json({ success: false, error: msg }, { status: 400 });
  }
}

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const headersList = await headers();
    const userId = headersList.get('x-user-id');
    if (!userId) return NextResponse.json({ success: false, error: 'Not authenticated' }, { status: 401 });

    const { id } = await params;
    await EmissionService.delete(id, userId);
    return NextResponse.json({ success: true, message: 'Emission deleted' });
  } catch (error) {
    const msg = error instanceof Error ? error.message : 'Failed to delete emission';
    return NextResponse.json({ success: false, error: msg }, { status: 400 });
  }
}
