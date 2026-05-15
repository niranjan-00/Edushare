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

    const savedResources = await db.savedResource.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: 'desc' },
      include: {
        resource: {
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
        },
      },
    });

    return NextResponse.json({ data: savedResources });
  } catch (error) {
    console.error('Get saved resources error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch saved resources' },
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
    const { resourceId, folderName } = body;

    if (!resourceId) {
      return NextResponse.json(
        { error: 'Resource ID is required' },
        { status: 400 }
      );
    }

    const resource = await db.resource.findUnique({
      where: { id: resourceId },
    });

    if (!resource) {
      return NextResponse.json(
        { error: 'Resource not found' },
        { status: 404 }
      );
    }

    // Check if already saved
    const existing = await db.savedResource.findUnique({
      where: {
        userId_resourceId: {
          userId: user.id,
          resourceId,
        },
      },
    });

    if (existing) {
      return NextResponse.json(
        { error: 'Resource already saved' },
        { status: 409 }
      );
    }

    const saved = await db.savedResource.create({
      data: {
        userId: user.id,
        resourceId,
        folderName: folderName || 'Default',
      },
      include: {
        resource: {
          include: {
            category: true,
          },
        },
      },
    });

    return NextResponse.json({ data: saved }, { status: 201 });
  } catch (error) {
    console.error('Save resource error:', error);
    return NextResponse.json(
      { error: 'Failed to save resource' },
      { status: 500 }
    );
  }
}
