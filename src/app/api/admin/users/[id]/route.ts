import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getUserFromRequest } from '@/lib/auth';

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getUserFromRequest(request);

    if (!user || user.role !== 'admin') {
      return NextResponse.json(
        { error: 'Admin access required' },
        { status: 403 }
      );
    }

    const { id } = await params;
    const targetUserId = parseInt(id);

    // Cannot ban yourself
    if (targetUserId === user.id) {
      return NextResponse.json(
        { error: 'Cannot modify your own account' },
        { status: 400 }
      );
    }

    const targetUser = await db.user.findUnique({
      where: { id: targetUserId },
    });

    if (!targetUser) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      );
    }

    const updatedUser = await db.user.update({
      where: { id: targetUserId },
      data: { isActive: !targetUser.isActive },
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

    // Log admin action
    await db.adminLog.create({
      data: {
        action: targetUser.isActive ? 'user_banned' : 'user_unbanned',
        targetType: 'user',
        targetId: targetUserId,
        details: `User ${targetUser.username} ${targetUser.isActive ? 'banned' : 'unbanned'}`,
        adminId: user.id,
      },
    });

    // Notify user
    await db.notification.create({
      data: {
        type: targetUser.isActive ? 'account_banned' : 'account_unbanned',
        title: targetUser.isActive ? 'Account Banned' : 'Account Reactivated',
        message: targetUser.isActive
          ? 'Your account has been banned by an administrator.'
          : 'Your account has been reactivated by an administrator.',
        userId: targetUserId,
      },
    });

    return NextResponse.json({ data: updatedUser });
  } catch (error) {
    console.error('Admin user ban error:', error);
    return NextResponse.json(
      { error: 'Failed to update user status' },
      { status: 500 }
    );
  }
}
