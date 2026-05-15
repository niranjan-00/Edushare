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

    // Get upload stats
    const uploadedResources = await db.resource.count({
      where: { uploaderId: user.id },
    });

    const approvedResources = await db.resource.count({
      where: { uploaderId: user.id, status: 'approved' },
    });

    const pendingResources = await db.resource.count({
      where: { uploaderId: user.id, status: 'pending' },
    });

    // Get download stats
    const totalDownloads = await db.download.count({
      where: { userId: user.id },
    });

    // Get saved resources count
    const savedCount = await db.savedResource.count({
      where: { userId: user.id },
    });

    // Get ratings given
    const ratingsGiven = await db.rating.count({
      where: { userId: user.id },
    });

    // Get groups joined
    const groupsJoined = await db.groupMember.count({
      where: { userId: user.id },
    });

    // Get unread notifications
    const unreadNotifications = await db.notification.count({
      where: { userId: user.id, isRead: false },
    });

    // Get recent uploads
    const recentUploads = await db.resource.findMany({
      where: { uploaderId: user.id },
      orderBy: { createdAt: 'desc' },
      take: 5,
      include: {
        category: true,
      },
    });

    // Get download history
    const recentDownloads = await db.download.findMany({
      where: { userId: user.id },
      orderBy: { downloadedAt: 'desc' },
      take: 5,
      include: {
        resource: {
          include: {
            category: true,
          },
        },
      },
    });

    return NextResponse.json({
      data: {
        stats: {
          uploads: uploadedResources,
          downloads: totalDownloads,
          avgRating: 0,
          groups: groupsJoined,
          saved: savedCount,
          unreadNotifications,
        },
        recentUploads: recentUploads.map((r: Record<string, unknown>) => ({
          id: r.id,
          title: r.title,
          description: r.description,
          fileType: r.fileType,
          fileSize: r.fileSize,
          createdAt: r.createdAt,
          downloadCount: r.downloadCount,
          viewCount: r.viewCount,
          ratingAvg: r.ratingAvg,
          categoryName: (r.category as Record<string, unknown>)?.name || null,
        })),
        recentNotifications: [],
      },
    });
  } catch (error) {
    console.error('Dashboard error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch dashboard data' },
      { status: 500 }
    );
  }
}
