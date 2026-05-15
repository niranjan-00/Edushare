import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getUserFromRequest } from '@/lib/auth';

export async function GET(request: NextRequest) {
  try {
    const user = await getUserFromRequest(request);

    if (!user || user.role !== 'admin') {
      return NextResponse.json(
        { error: 'Admin access required' },
        { status: 403 }
      );
    }

    const totalUsers = await db.user.count();
    const activeUsers = await db.user.count({ where: { isActive: true } });
    const bannedUsers = await db.user.count({ where: { isActive: false } });

    const totalResources = await db.resource.count();
    const approvedResources = await db.resource.count({ where: { status: 'approved' } });
    const pendingResources = await db.resource.count({ where: { status: 'pending' } });
    const rejectedResources = await db.resource.count({ where: { status: 'rejected' } });

    const totalDownloads = await db.download.count();
    const totalRatings = await db.rating.count();
    const totalGroups = await db.studyGroup.count();
    const totalNotifications = await db.notification.count();

    const avgRating = await db.resource.aggregate({
      _avg: { ratingAvg: true },
      where: { status: 'approved' },
    });

    // Recent signups
    const recentSignups = await db.user.findMany({
      orderBy: { createdAt: 'desc' },
      take: 5,
      select: {
        id: true,
        username: true,
        email: true,
        fullName: true,
        role: true,
        isActive: true,
        createdAt: true,
      },
    });

    // Resources by category
    const resourcesByCategory = await db.category.findMany({
      include: {
        _count: {
          select: { resources: true },
        },
      },
    });

    // Recent admin actions
    const recentAdminActions = await db.adminLog.findMany({
      orderBy: { createdAt: 'desc' },
      take: 10,
      include: {
        admin: {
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
        users: {
          total: totalUsers,
          active: activeUsers,
          banned: bannedUsers,
        },
        resources: {
          total: totalResources,
          approved: approvedResources,
          pending: pendingResources,
          rejected: rejectedResources,
        },
        downloads: totalDownloads,
        ratings: totalRatings,
        groups: totalGroups,
        notifications: totalNotifications,
        averageRating: avgRating._avg.ratingAvg
          ? Math.round(avgRating._avg.ratingAvg * 10) / 10
          : 0,
        recentSignups,
        resourcesByCategory: resourcesByCategory.map((c) => ({
          id: c.id,
          name: c.name,
          resourceCount: c._count.resources,
        })),
        recentAdminActions,
      },
    });
  } catch (error) {
    console.error('Admin dashboard error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch admin dashboard' },
      { status: 500 }
    );
  }
}
