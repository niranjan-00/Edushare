import { NextRequest, NextResponse } from 'next/server';
import { execSync } from 'child_process';
import { db } from '@/lib/db';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { query } = body;

    if (!query) {
      return NextResponse.json(
        { error: 'Search query is required' },
        { status: 400 }
      );
    }

    // Get available resources for context
    const resources = await db.resource.findMany({
      where: { status: 'approved' },
      select: {
        id: true,
        title: true,
        description: true,
        subject: true,
        semester: true,
        tags: true,
        fileType: true,
        ratingAvg: true,
        category: {
          select: { name: true },
        },
      },
      take: 50,
    });

    const resourceContext = resources
      .map(
        (r) =>
          `ID:${r.id} | "${r.title}" | ${r.category?.name || 'Uncategorized'} | ${r.subject || 'N/A'} | ${r.semester || 'N/A'} | Type: ${r.fileType} | Rating: ${r.ratingAvg} | Tags: ${r.tags}`
      )
      .join('\n');

    const prompt = `You are an AI search assistant for EduShare, an educational resource sharing platform. A user is searching for: "${query}"

Here are the available resources:
${resourceContext}

Based on the search query, return a JSON array of the most relevant resource IDs ranked by relevance. Also provide a brief explanation of why these resources match.

Format your response as JSON:
{
  "results": [list of resource IDs as numbers],
  "explanation": "brief explanation of the search results"
}

Only return resources that are genuinely relevant to the query. If no resources match, return an empty array.`;

    let aiResponse: string;
    try {
      aiResponse = execSync(`z-ai chat --prompt ${JSON.stringify(prompt)}`, {
        encoding: 'utf-8',
        timeout: 30000,
        maxBuffer: 1024 * 1024,
      }).trim();
    } catch {
      // Fallback: simple text matching if AI is unavailable
      const matchingResources = resources.filter(
        (r) =>
          r.title.toLowerCase().includes(query.toLowerCase()) ||
          (r.description && r.description.toLowerCase().includes(query.toLowerCase())) ||
          (r.subject && r.subject.toLowerCase().includes(query.toLowerCase())) ||
          r.tags.toLowerCase().includes(query.toLowerCase()) ||
          (r.category?.name && r.category.name.toLowerCase().includes(query.toLowerCase()))
      );

      return NextResponse.json({
        data: {
          results: matchingResources.map((r) => r.id),
          explanation: `Found ${matchingResources.length} resources matching "${query}" using basic search.`,
          resources: matchingResources,
          aiPowered: false,
        },
      });
    }

    // Try to parse AI response
    try {
      // Extract JSON from AI response (might have markdown formatting)
      const jsonMatch = aiResponse.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]);
        const resultIds: number[] = parsed.results || [];

        // Fetch full resource data for matched IDs
        const matchedResources = await db.resource.findMany({
          where: {
            id: { in: resultIds },
            status: 'approved',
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

        // Sort by the order AI suggested
        const sortedResources = resultIds
          .map((id: number) => matchedResources.find((r) => r.id === id))
          .filter(Boolean);

        return NextResponse.json({
          data: {
            results: resultIds,
            explanation: parsed.explanation || '',
            resources: sortedResources,
            aiPowered: true,
          },
        });
      }
    } catch {
      // JSON parsing failed, return AI text response
    }

    return NextResponse.json({
      data: {
        results: [],
        explanation: aiResponse,
        resources: [],
        aiPowered: true,
      },
    });
  } catch (error) {
    console.error('AI search error:', error);
    return NextResponse.json(
      { error: 'Failed to perform AI search' },
      { status: 500 }
    );
  }
}
