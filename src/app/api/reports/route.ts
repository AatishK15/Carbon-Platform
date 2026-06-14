import { NextResponse } from 'next/server';
import { headers } from 'next/headers';
import prisma from '@/infrastructure/database/prisma';

export async function GET(request: Request) {
  try {
    const headersList = await headers();
    const userId = headersList.get('x-user-id');
    if (!userId) return NextResponse.json({ success: false, error: 'Not authenticated' }, { status: 401 });

    const { searchParams } = new URL(request.url);
    const startDate = searchParams.get('startDate');
    const endDate = searchParams.get('endDate');
    const category = searchParams.get('category');

    const where: Record<string, unknown> = { userId };
    if (category) where.category = category;
    if (startDate || endDate) {
      where.date = {};
      if (startDate) (where.date as Record<string, unknown>).gte = new Date(startDate);
      if (endDate) (where.date as Record<string, unknown>).lte = new Date(endDate);
    }

    const emissions = await prisma.emission.findMany({
      where,
      orderBy: { date: 'desc' },
      include: { factor: true },
    });

    return NextResponse.json({ success: true, data: emissions });
  } catch (error) {
    return NextResponse.json({ success: false, error: 'Failed to generate report' }, { status: 500 });
  }
}
