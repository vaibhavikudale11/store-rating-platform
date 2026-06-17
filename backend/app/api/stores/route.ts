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

    const userId = decoded.id;

    const url = new URL(req.url);
    const search = url.searchParams.get('search') || undefined;
    const sortBy = url.searchParams.get('sortBy') || 'name';
    const order = url.searchParams.get('order') === 'desc' ? 'desc' : 'asc';

    const stores = await prisma.store.findMany({
      where: search ? {
        OR: [
          { name: { contains: search, mode: 'insensitive' } },
          { address: { contains: search, mode: 'insensitive' } }
        ]
      } : undefined,
      include: {
        ratings: true,
      }
    });

    const storesData = stores.map(store => {
      const avgRating = store.ratings.length > 0
        ? store.ratings.reduce((acc, r) => acc + r.rating, 0) / store.ratings.length
        : 0;
      
      const myRating = store.ratings.find(r => r.userId === userId);

      return {
        id: store.id,
        name: store.name,
        address: store.address,
        averageRating: avgRating,
        myRating: myRating ? { id: myRating.id, rating: myRating.rating } : null,
      };
    });

    storesData.sort((a: any, b: any) => {
      if (a[sortBy] < b[sortBy]) return order === 'asc' ? -1 : 1;
      if (a[sortBy] > b[sortBy]) return order === 'asc' ? 1 : -1;
      return 0;
    });

    return NextResponse.json(storesData, { status: 200 });

  } catch (error) {
    console.error('Stores GET error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
