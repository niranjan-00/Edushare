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
    const body = await request.json();
    const { action, reason } = body;

    if (!action || !['approve', 'reject'].includes(action)) {
      return NextResponse.json(
        { error: 'Action must be "approve" or "reject"' },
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

    const newStatus = action === 'approve' ? 'approved' : 'rejected';

    const updatedResource = await db.resource.update({
      where: { id: parseInt(id) },
      data: { status: newStatus },
      include: {
        category: true,
        uploader: {
          select: {
            id: true,
            username: true,
            fullName: true,
            email: true,
          },
        },
      },
    });

    // Log admin action
    await db.adminLog.create({
      data: {
        action: `resource_${action}d`,
        targetType: 'resource',
        targetId: parseInt(id),
        details: reason || `Resource ${action}d by admin`,
        adminId: user.id,
      },
    });

    // Notify uploader
    await db.notification.create({
      data: {
        type: action === 'approve' ? 'resource_approved' : 'resource_rejected',
        title: `Resource ${action}d`,
        message: reason
          ? `Your resource "${resource.title}" has been ${action}d. Reason: ${reason}`
          : `Your resource "${resource.title}" has been ${action}d.`,
        referenceId: parseInt(id),
        referenceType: 'resource',
        userId: resource.uploaderId,
      },
    });

    return NextResponse.json({ data: updatedResource });
  } catch (error) {
    console.error('Admin resource action error:', error);
    return NextResponse.json(
      { error: 'Failed to update resource status' },
      { status: 500 }
    );
  }
}
