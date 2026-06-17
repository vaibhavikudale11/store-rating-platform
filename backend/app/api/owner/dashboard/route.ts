import { NextResponse } from 'next/server';
import prisma from '@/lib/db';
import { cookies } from 'next/headers';
import jwt from 'jsonwebtoken';

export async function GET(req: Request) {
  try {
    const cookieStore = cookies();
    const token = cookieStore.get('auth_token')?.value;

    if (!token) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    let decoded: any;
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET || 'fallback-secret-key-change-in-prod');
    } catch (e) {
      return NextResponse.json({ error: 'Invalid token' }, { status: 401 });
    }

    if (decoded.role !== 'STORE_OWNER') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const userId = decoded.id;

    const store = await prisma.store.findFirst({
      where: { ownerId: userId },
      include: {
        ratings: {
          include: {
            user: { select: { name: true, email: true } }
          }
        }
      }
    });

    if (!store) {
      return NextResponse.json({ message: 'No store found for this owner' }, { status: 404 });
    }

    const avgRating = store.ratings.length > 0
      ? store.ratings.reduce((acc, r) => acc + r.rating, 0) / store.ratings.length
      : 0;

    const raters = store.ratings.map(r => ({
      userName: r.user.name,
      userEmail: r.user.email,
      rating: r.rating,
      submittedAt: r.createdAt
    }));

    return NextResponse.json({
      storeName: store.name,
      storeAddress: store.address,
      averageRating: avgRating,
      totalRatings: store.ratings.length,
      raters,
    }, { status: 200 });

  } catch (error) {
    console.error('Owner dashboard GET error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
