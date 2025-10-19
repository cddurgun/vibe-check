import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function GET(request: NextRequest) {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Get user details
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: {
        createdAt: true,
      },
    });

    // Count total vibes (generations)
    const totalVibes = await prisma.generation.count({
      where: { userId: session.user.id },
    });

    // Count total orders
    const totalOrders = await prisma.order.count({
      where: { userId: session.user.id },
    });

    return NextResponse.json({
      totalVibes,
      totalOrders,
      memberSince: user?.createdAt || new Date(),
    });
  } catch (error: any) {
    console.error('Error fetching profile stats:', error);
    return NextResponse.json(
      { error: 'Failed to fetch stats', details: error.message },
      { status: 500 }
    );
  }
}
