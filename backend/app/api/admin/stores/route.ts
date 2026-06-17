import { NextResponse } from 'next/server';
import prisma from '@/lib/db';
import { z } from 'zod';

const createStoreSchema = z.object({
  name: z.string().min(20).max(60),
  email: z.string().email(),
  address: z.string().max(400),
  ownerId: z.string().uuid(),
});

export async function GET(req: Request) {
  try {
    const url = new URL(req.url);
    const name = url.searchParams.get('name') || undefined;
    const email = url.searchParams.get('email') || undefined;
    const address = url.searchParams.get('address') || undefined;
    
    const sortBy = url.searchParams.get('sortBy') || 'createdAt';
    const order = url.searchParams.get('order') === 'asc' ? 'asc' : 'desc';

    const stores = await prisma.store.findMany({
      where: {
        ...(name && { name: { contains: name, mode: 'insensitive' } }),
        ...(email && { email: { contains: email, mode: 'insensitive' } }),
        ...(address && { address: { contains: address, mode: 'insensitive' } }),
      },
      include: {
        ratings: true,
        owner: {
          select: { name: true }
        }
      }
    });

    const storesWithRating = stores.map(store => {
      const avgRating = store.ratings.length > 0
        ? store.ratings.reduce((acc, r) => acc + r.rating, 0) / store.ratings.length
        : 0;
      return {
        id: store.id,
        name: store.name,
        email: store.email,
        address: store.address,
        ownerName: store.owner.name,
        averageRating: avgRating,
        totalRatings: store.ratings.length,
        createdAt: store.createdAt,
      };
    });

    storesWithRating.sort((a: any, b: any) => {
      if (a[sortBy] < b[sortBy]) return order === 'asc' ? -1 : 1;
      if (a[sortBy] > b[sortBy]) return order === 'asc' ? 1 : -1;
      return 0;
    });

    return NextResponse.json(storesWithRating, { status: 200 });
  } catch (error) {
    console.error('Admin stores GET error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsedData = createStoreSchema.parse(body);

    const existingStore = await prisma.store.findUnique({
      where: { email: parsedData.email },
    });

    if (existingStore) {
      return NextResponse.json({ error: 'Store with this email already exists' }, { status: 400 });
    }

    const owner = await prisma.user.findUnique({
      where: { id: parsedData.ownerId }
    });

    if (!owner || owner.role !== 'STORE_OWNER') {
      return NextResponse.json({ error: 'Invalid owner ID or owner is not a STORE_OWNER' }, { status: 400 });
    }

    const store = await prisma.store.create({
      data: {
        name: parsedData.name,
        email: parsedData.email,
        address: parsedData.address,
        ownerId: parsedData.ownerId,
      },
    });

    return NextResponse.json({ message: 'Store created successfully', store }, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: (error as any).errors }, { status: 400 });
    }
    console.error('Admin stores POST error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
