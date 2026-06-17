import { NextResponse } from 'next/server';
import prisma from '@/lib/db';
import { cookies } from 'next/headers';
import jwt from 'jsonwebtoken';
import { z } from 'zod';

const ratingSchema = z.object({
  storeId: z.string().uuid(),
  rating: z.number().int().min(1).max(5),
});

export async function POST(req: Request) {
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

    const body = await req.json();
    const parsedData = ratingSchema.parse(body);

    const existingRating = await prisma.rating.findUnique({
      where: {
        userId_storeId: {
          userId,
          storeId: parsedData.storeId,
        }
      }
    });

    if (existingRating) {
      return NextResponse.json({ error: 'Rating already exists. Use PATCH to update.' }, { status: 400 });
    }

    const newRating = await prisma.rating.create({
      data: {
        userId,
        storeId: parsedData.storeId,
        rating: parsedData.rating,
      }
    });

    return NextResponse.json({ message: 'Rating submitted successfully', rating: newRating }, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: (error as any).errors }, { status: 400 });
    }
    console.error('Ratings POST error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
