import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getUserFromRequest } from '@/lib/auth';

export async function GET(request: NextRequest) {
  try {
    const user = await getUserFromRequest(request);

    if (!user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    // Get user's interaction history
    const userDownloads = await db.download.findMany({
      where: { userId: user.id },
      include: {
        resource: {
          include: { category: true },
        },
      },
      take: 20,
      orderBy: { downloadedAt: 'desc' },
    });

    const userRatings = await db.rating.findMany({
      where: { userId: user.id },
      include: {
        resource: {
          include: { category: true },
        },
      },
      orderBy: { createdAt: 'desc' },
      take: 20,
    });

    const userSaved = await db.savedResource.findMany({
      where: { userId: user.id },
      include: {
        resource: {
          include: { category: true },
        },
      },
      take: 20,
      orderBy: { createdAt: 'desc' },
    });

    // Determine preferred categories
    const categoryCount: Record<string, number> = {};
    const allInteracted = [
      ...userDownloads.map((d) => d.resource),
      ...userRatings.map((r) => r.resource),
      ...userSaved.map((s) => s.resource),
    ];

    for (const resource of allInteracted) {
      const catName = resource.category?.name || 'Uncategorized';
      categoryCount[catName] = (categoryCount[catName] || 0) + 1;
    }

    const preferredCategories = Object.entries(categoryCount)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 3)
      .map(([name]) => name);

    // Get IDs of resources the user has already interacted with
    const interactedIds = new Set(allInteracted.map((r) => r.id));

    // Find recommended resources based on preferred categories
    let recommendedResources;

    if (preferredCategories.length > 0) {
      const preferredCategoryRecords = await db.category.findMany({
        where: {
          name: { in: preferredCategories },
        },
        select: { id: true },
      });
      const preferredCategoryIds = preferredCategoryRecords.map((c) => c.id);

      recommendedResources = await db.resource.findMany({
        where: {
          status: 'approved',
          id: { notIn: Array.from(interactedIds) },
          categoryId: { in: preferredCategoryIds },
        },
        orderBy: [
          { ratingAvg: 'desc' },
          { downloadCount: 'desc' },
        ],
        take: 10,
        include: {
          category: true,
          uploader: {
            select: {
              id: true,
              username: true,
              fullName: true,
              avatarUrl: true,
            },
          },
        },
      });
    }

    // If not enough recommendations, fill with popular resources
    if (!recommendedResources || recommendedResources.length < 5) {
      const existingIds = recommendedResources
        ? recommendedResources.map((r) => r.id)
        : [];
      const excludeIds = [...Array.from(interactedIds), ...existingIds];

      const popularResources = await db.resource.findMany({
        where: {
          status: 'approved',
          id: { notIn: excludeIds },
        },
        orderBy: [
          { ratingAvg: 'desc' },
          { downloadCount: 'desc' },
        ],
        take: 10 - (recommendedResources?.length || 0),
        include: {
          category: true,
          uploader: {
            select: {
              id: true,
              username: true,
              fullName: true,
              avatarUrl: true,
            },
          },
        },
      });

      recommendedResources = [
        ...(recommendedResources || []),
        ...popularResources,
      ];
    }

    return NextResponse.json({
      data: {
        recommendations: recommendedResources,
        preferredCategories,
        reason: preferredCategories.length > 0
          ? `Based on your interest in ${preferredCategories.join(', ')}`
          : 'Popular resources you might like',
      },
    });
  } catch (error) {
    console.error('AI recommend error:', error);
    return NextResponse.json(
      { error: 'Failed to get recommendations' },
      { status: 500 }
    );
  }
}
