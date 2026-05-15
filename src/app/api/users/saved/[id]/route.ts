import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getUserFromRequest } from '@/lib/auth';

export async function DELETE(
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
    const savedResource = await db.savedResource.findFirst({
      where: {
        id: parseInt(id),
        userId: user.id,
      },
    });

    if (!savedResource) {
      return NextResponse.json(
        { error: 'Saved resource not found' },
        { status: 404 }
      );
    }

    await db.savedResource.delete({
      where: { id: parseInt(id) },
    });

    return NextResponse.json({ data: { message: 'Resource unsaved successfully' } });
  } catch (error) {
    console.error('Unsave resource error:', error);
    return NextResponse.json(
      { error: 'Failed to unsave resource' },
      { status: 500 }
    );
  }
}
