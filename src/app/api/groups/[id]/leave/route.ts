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

    const member = await db.groupMember.findUnique({
      where: {
        groupId_userId: {
          groupId: parseInt(id),
          userId: user.id,
        },
      },
    });

    if (!member) {
      return NextResponse.json(
        { error: 'Not a member of this group' },
        { status: 404 }
      );
    }

    // Cannot leave if you are the creator/admin
    const group = await db.studyGroup.findUnique({
      where: { id: parseInt(id) },
    });

    if (group?.createdById === user.id) {
      return NextResponse.json(
        { error: 'Group creator cannot leave. Transfer ownership or delete the group.' },
        { status: 400 }
      );
    }

    await db.groupMember.delete({
      where: {
        groupId_userId: {
          groupId: parseInt(id),
          userId: user.id,
        },
      },
    });

    return NextResponse.json({ data: { message: 'Left group successfully' } });
  } catch (error) {
    console.error('Leave group error:', error);
    return NextResponse.json(
      { error: 'Failed to leave group' },
      { status: 500 }
    );
  }
}
