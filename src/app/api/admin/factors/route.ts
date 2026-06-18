import { NextResponse } from 'next/server';
import prisma from '@/infrastructure/database/prisma';
import { createEmissionFactorSchema, updateEmissionFactorSchema } from '@/application/validators';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const category = searchParams.get('category') || undefined;
    const where: Record<string, unknown> = {};
    if (category) where.category = category;

    const factors = await prisma.emissionFactor.findMany({
      where,
      orderBy: [{ category: 'asc' }, { subcategory: 'asc' }, { label: 'asc' }],
    });
    return NextResponse.json({ success: true, data: factors });
  } catch (error) {
    return NextResponse.json({ success: false, error: 'Failed to fetch factors' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = createEmissionFactorSchema.safeParse(body);
    if (!parsed.success) return NextResponse.json({ success: false, error: parsed.error.issues[0].message }, { status: 400 });

    const factor = await prisma.emissionFactor.create({ data: parsed.data });
    return NextResponse.json({ success: true, data: factor }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ success: false, error: 'Failed to create factor' }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  try {
    const body = await request.json();
    const { id, ...data } = body;
    if (!id) return NextResponse.json({ success: false, error: 'Factor ID required' }, { status: 400 });

    const parsed = updateEmissionFactorSchema.safeParse(data);
    if (!parsed.success) return NextResponse.json({ success: false, error: parsed.error.issues[0].message }, { status: 400 });

    const factor = await prisma.emissionFactor.update({ where: { id }, data: parsed.data });
    return NextResponse.json({ success: true, data: factor });
  } catch (error) {
    return NextResponse.json({ success: false, error: 'Failed to update factor' }, { status: 500 });
  }
}
