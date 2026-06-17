import { NextResponse } from 'next/server';
import prisma from '@/lib/db';
import { cookies } from 'next/headers';
import jwt from 'jsonwebtoken';
import { z } from 'zod';

const updateRatingSchema = z.object({
  rating: z.number().int().min(1).max(5),
});

export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  try {
    const { id } = params;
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

    const existingRating = await prisma.rating.findUnique({
      where: { id }
    });

    if (!existingRating || existingRating.userId !== userId) {
      return NextResponse.json({ error: 'Rating not found or unauthorized' }, { status: 404 });
    }

    const body = await req.json();
    const parsedData = updateRatingSchema.parse(body);

    const updatedRating = await prisma.rating.update({
      where: { id },
      data: { rating: parsedData.rating },
    });

    return NextResponse.json({ message: 'Rating updated successfully', rating: updatedRating }, { status: 200 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: (error as any).errors }, { status: 400 });
    }
    console.error('Ratings PATCH error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
