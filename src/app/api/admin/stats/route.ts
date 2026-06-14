import { NextResponse } from 'next/server';
import prisma from '@/infrastructure/database/prisma';

export async function GET() {
  try {
    const [totalUsers, totalEmissions, activeChallengers, totalFactors] = await Promise.all([
      prisma.user.count({ where: { role: 'USER' } }),
      prisma.emission.aggregate({ _sum: { co2Amount: true } }),
      prisma.challengeParticipant.count({ where: { status: 'active' } }),
      prisma.emissionFactor.count({ where: { isActive: true } }),
    ]);

    // Recent users
    const recentUsers = await prisma.user.findMany({
      orderBy: { createdAt: 'desc' },
      take: 10,
      select: { id: true, name: true, email: true, role: true, createdAt: true, isActive: true },
    });

    return NextResponse.json({
      success: true,
      data: {
        stats: {
          totalUsers,
          totalEmissionsLogged: totalEmissions._sum.co2Amount || 0,
          activeChallengers,
          totalFactors,
        },
        recentUsers,
      },
    });
  } catch (error) {
    return NextResponse.json({ success: false, error: 'Failed to get admin stats' }, { status: 500 });
  }
}
