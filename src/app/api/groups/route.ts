import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getUserFromRequest } from '@/lib/auth';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const scope = searchParams.get('scope') || 'public';

    if (scope === 'my') {
      const user = await getUserFromRequest(request);
      if (!user) {
        return NextResponse.json(
          { error: 'Unauthorized' },
          { status: 401 }
        );
      }

      const groups = await db.studyGroup.findMany({
        where: {
          members: {
            some: { userId: user.id },
          },
        },
        include: {
          createdBy: {
            select: {
              id: true,
              username: true,
              fullName: true,
              avatarUrl: true,
            },
          },
          _count: {
            select: { members: true, messages: true, resources: true },
          },
        },
        orderBy: { createdAt: 'desc' },
      });

      return NextResponse.json({ data: groups });
    }

    // Public groups
    const groups = await db.studyGroup.findMany({
      where: { isPrivate: false },
      include: {
        createdBy: {
          select: {
            id: true,
            username: true,
            fullName: true,
            avatarUrl: true,
          },
        },
        _count: {
          select: { members: true, messages: true, resources: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json({ data: groups });
  } catch (error) {
    console.error('Get groups error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch groups' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await getUserFromRequest(request);

    if (!user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { name, description, isPrivate, maxMembers } = body;

    if (!name) {
      return NextResponse.json(
        { error: 'Group name is required' },
        { status: 400 }
      );
    }

    const group = await db.studyGroup.create({
      data: {
        name,
        description: description || null,
        isPrivate: isPrivate || false,
        maxMembers: maxMembers || 50,
        createdById: user.id,
      },
    });

    // Add creator as admin member
    await db.groupMember.create({
      data: {
        groupId: group.id,
        userId: user.id,
        role: 'admin',
      },
    });

    const groupWithDetails = await db.studyGroup.findUnique({
      where: { id: group.id },
      include: {
        createdBy: {
          select: {
            id: true,
            username: true,
            fullName: true,
            avatarUrl: true,
          },
        },
        members: {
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
        },
        _count: {
          select: { messages: true, resources: true },
        },
      },
    });

    return NextResponse.json({ data: groupWithDetails }, { status: 201 });
  } catch (error) {
    console.error('Create group error:', error);
    return NextResponse.json(
      { error: 'Failed to create group' },
      { status: 500 }
    );
  }
}
