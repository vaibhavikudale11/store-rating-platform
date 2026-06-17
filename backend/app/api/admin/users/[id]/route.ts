import { NextResponse } from 'next/server';
import prisma from '@/lib/db';

export async function GET(req: Request, { params }: { params: { id: string } }) {
  try {
    const { id } = params;

    const user = await prisma.user.findUnique({
      where: { id },
      include: {
        stores: {
          include: {
            ratings: true
          }
        }
      }
    });

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    let result: any = {
      id: user.id,
      name: user.name,
      email: user.email,
      address: user.address,
      role: user.role,
      createdAt: user.createdAt,
    };

    if (user.role === 'STORE_OWNER') {
      const storesWithAvgRating = user.stores.map(store => {
        const avgRating = store.ratings.length > 0
          ? store.ratings.reduce((acc, r) => acc + r.rating, 0) / store.ratings.length
          : 0;
        return {
          id: store.id,
          name: store.name,
          address: store.address,
          averageRating: avgRating,
          totalRatings: store.ratings.length
        };
      });
      result.stores = storesWithAvgRating;
    }

    return NextResponse.json(result, { status: 200 });
  } catch (error) {
    console.error('Admin user detail GET error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
