import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getUserFromRequest } from '@/lib/auth';

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getUserFromRequest(request);

    if (!user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const { id } = await params;
    const body = await request.json();
    const { rating, review } = body;

    if (!rating || rating < 1 || rating > 5) {
      return NextResponse.json(
        { error: 'Rating must be between 1 and 5' },
        { status: 400 }
      );
    }

    const resource = await db.resource.findUnique({
      where: { id: parseInt(id) },
    });

    if (!resource) {
      return NextResponse.json(
        { error: 'Resource not found' },
        { status: 404 }
      );
    }

    // Upsert rating
    const existingRating = await db.rating.findUnique({
      where: {
        resourceId_userId: {
          resourceId: parseInt(id),
          userId: user.id,
        },
      },
    });

    if (existingRating) {
      await db.rating.update({
        where: { id: existingRating.id },
        data: { rating, review: review || null },
      });
    } else {
      await db.rating.create({
        data: {
          rating,
          review: review || null,
          resourceId: parseInt(id),
          userId: user.id,
        },
      });
    }

    // Update average rating
    const ratings = await db.rating.findMany({
      where: { resourceId: parseInt(id) },
      select: { rating: true },
    });

    const avgRating = ratings.reduce((sum, r) => sum + r.rating, 0) / ratings.length;

    await db.resource.update({
      where: { id: parseInt(id) },
      data: { ratingAvg: Math.round(avgRating * 10) / 10 },
    });

    return NextResponse.json({
      data: {
        rating: rating,
        review: review || null,
        averageRating: Math.round(avgRating * 10) / 10,
        totalRatings: ratings.length,
      },
    });
  } catch (error) {
    console.error('Rate resource error:', error);
    return NextResponse.json(
      { error: 'Failed to rate resource' },
      { status: 500 }
    );
  }
}
