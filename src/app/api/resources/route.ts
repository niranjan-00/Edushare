import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getUserFromRequest } from '@/lib/auth';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const category = searchParams.get('category');
    const semester = searchParams.get('semester');
    const type = searchParams.get('type');
    const search = searchParams.get('search');
    const sort = searchParams.get('sort') || 'newest';
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '12');

    const where: Record<string, unknown> = { status: 'approved' };

    if (category) {
      where.categoryId = parseInt(category);
    }
    if (semester) {
      where.semester = semester;
    }
    if (type) {
      where.fileType = type;
    }
    if (search) {
      where.OR = [
        { title: { contains: search } },
        { description: { contains: search } },
        { subject: { contains: search } },
        { tags: { contains: search } },
      ];
    }

    const orderBy: Record<string, string> = {};
    switch (sort) {
      case 'newest':
        orderBy.createdAt = 'desc';
        break;
      case 'oldest':
        orderBy.createdAt = 'asc';
        break;
      case 'popular':
        orderBy.viewCount = 'desc';
        break;
      case 'downloaded':
        orderBy.downloadCount = 'desc';
        break;
      case 'rated':
        orderBy.ratingAvg = 'desc';
        break;
      default:
        orderBy.createdAt = 'desc';
    }

    const total = await db.resource.count({ where });

    const resources = await db.resource.findMany({
      where,
      orderBy,
      skip: (page - 1) * limit,
      take: limit,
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
    });

    // Transform resources to flat format expected by frontend
    const transformed = resources.map((r: Record<string, unknown>) => ({
      id: r.id,
      title: r.title,
      description: r.description,
      fileUrl: r.fileUrl,
      fileType: r.fileType,
      fileSize: r.fileSize,
      thumbnailUrl: r.thumbnailUrl,
      semester: r.semester,
      subject: r.subject,
      tags: r.tags,
      status: r.status,
      downloadCount: r.downloadCount,
      viewCount: r.viewCount,
      ratingAvg: r.ratingAvg,
      createdAt: r.createdAt,
      categoryId: r.categoryId,
      uploaderId: r.uploaderId,
      categoryName: (r.category as Record<string, unknown>)?.name || null,
      categoryColor: (r.category as Record<string, unknown>)?.color || null,
      uploaderName: (r.uploader as Record<string, unknown>)?.username || null,
      uploaderAvatar: (r.uploader as Record<string, unknown>)?.avatarUrl || null,
    }));

    return NextResponse.json({
      data: transformed,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error('Get resources error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch resources' },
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

    const formData = await request.formData();
    const title = formData.get('title') as string;
    const description = formData.get('description') as string;
    const fileUrl = formData.get('fileUrl') as string;
    const fileType = formData.get('fileType') as string;
    const fileSize = formData.get('fileSize') as string;
    const semester = formData.get('semester') as string;
    const subject = formData.get('subject') as string;
    const tags = formData.get('tags') as string;
    const categoryId = formData.get('categoryId') as string;
    const thumbnailUrl = formData.get('thumbnailUrl') as string;

    if (!title || !fileUrl || !fileType) {
      return NextResponse.json(
        { error: 'Title, fileUrl, and fileType are required' },
        { status: 400 }
      );
    }

    const resource = await db.resource.create({
      data: {
        title,
        description: description || null,
        fileUrl,
        fileType,
        fileSize: fileSize ? parseInt(fileSize) : null,
        thumbnailUrl: thumbnailUrl || null,
        semester: semester || null,
        subject: subject || null,
        tags: tags || '[]',
        status: 'pending',
        categoryId: categoryId ? parseInt(categoryId) : null,
        uploaderId: user.id,
      },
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
    });

    return NextResponse.json({ data: resource }, { status: 201 });
  } catch (error) {
    console.error('Create resource error:', error);
    return NextResponse.json(
      { error: 'Failed to create resource' },
      { status: 500 }
    );
  }
}
