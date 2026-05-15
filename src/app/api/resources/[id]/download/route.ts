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
    const resource = await db.resource.findUnique({
      where: { id: parseInt(id) },
    });

    if (!resource) {
      return NextResponse.json(
        { error: 'Resource not found' },
        { status: 404 }
      );
    }

    // Track download
    const existingDownload = await db.download.findUnique({
      where: {
        userId_resourceId: {
          userId: user.id,
          resourceId: parseInt(id),
        },
      },
    });

    if (!existingDownload) {
      await db.download.create({
        data: {
          userId: user.id,
          resourceId: parseInt(id),
        },
      });

      // Increment download count
      await db.resource.update({
        where: { id: parseInt(id) },
        data: { downloadCount: { increment: 1 } },
      });
    }

    return NextResponse.json({
      data: {
        fileUrl: resource.fileUrl,
        fileType: resource.fileType,
        fileSize: resource.fileSize,
        title: resource.title,
      },
    });
  } catch (error) {
    console.error('Download resource error:', error);
    return NextResponse.json(
      { error: 'Failed to track download' },
      { status: 500 }
    );
  }
}
