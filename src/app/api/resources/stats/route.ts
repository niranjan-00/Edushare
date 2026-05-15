import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET() {
  try {
    const totalResources = await db.resource.count({
      where: { status: 'approved' },
    });

    const pendingResources = await db.resource.count({
      where: { status: 'pending' },
    });

    const totalDownloads = await db.download.count();

    const totalUsers = await db.user.count();

    const totalCategories = await db.category.count();

    const totalRatings = await db.rating.count();

    const avgRating = await db.resource.aggregate({
      _avg: { ratingAvg: true },
      where: { status: 'approved' },
    });

    const topCategories = await db.category.findMany({
      include: {
        _count: {
          select: { resources: { where: { status: 'approved' } } },
        },
      },
      orderBy: {
        resources: { _count: 'desc' },
      },
      take: 5,
    });

    const recentResources = await db.resource.findMany({
      where: { status: 'approved' },
      orderBy: { createdAt: 'desc' },
      take: 5,
      include: {
        category: true,
        uploader: {
          select: {
            id: true,
            username: true,
            fullName: true,
          },
        },
      },
    });

    return NextResponse.json({
      data: {
        totalResources,
        pendingResources,
        totalDownloads,
        totalUsers,
        totalCategories,
        totalRatings,
        averageRating: avgRating._avg.ratingAvg
          ? Math.round(avgRating._avg.ratingAvg * 10) / 10
          : 0,
        topCategories: topCategories.map((c) => ({
          id: c.id,
          name: c.name,
          icon: c.icon,
          color: c.color,
          resourceCount: c._count.resources,
        })),
        recentResources,
      },
    });
  } catch (error) {
    console.error('Get stats error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch stats' },
      { status: 500 }
    );
  }
}
