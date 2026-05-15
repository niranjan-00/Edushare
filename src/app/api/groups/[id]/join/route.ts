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
    const group = await db.studyGroup.findUnique({
      where: { id: parseInt(id) },
      include: { members: true },
    });

    if (!group) {
      return NextResponse.json(
        { error: 'Group not found' },
        { status: 404 }
      );
    }

    // Check if already a member
    const existingMember = await db.groupMember.findUnique({
      where: {
        groupId_userId: {
          groupId: parseInt(id),
          userId: user.id,
        },
      },
    });

    if (existingMember) {
      return NextResponse.json(
        { error: 'Already a member of this group' },
        { status: 409 }
      );
    }

    // Check if group is full
    if (group.members.length >= group.maxMembers) {
      return NextResponse.json(
        { error: 'Group is full' },
        { status: 400 }
      );
    }

    const member = await db.groupMember.create({
      data: {
        groupId: parseInt(id),
        userId: user.id,
        role: 'member',
      },
      include: {
        user: {
          select: {
            id: true,
            username: true,
            fullName: true,
            avatarUrl: true,
          },
        },
      },
    });

    // Create notification for group admin
    await db.notification.create({
      data: {
        type: 'group_join',
        title: 'New member joined',
        message: `${user.fullName || user.username} joined your group "${group.name}"`,
        referenceId: group.id,
        referenceType: 'group',
        userId: group.createdById,
      },
    });

    return NextResponse.json({ data: member }, { status: 201 });
  } catch (error) {
    console.error('Join group error:', error);
    return NextResponse.json(
      { error: 'Failed to join group' },
      { status: 500 }
    );
  }
}
