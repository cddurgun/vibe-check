import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

// GET - Fetch user's vibes
export async function GET(request: NextRequest) {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const generations = await prisma.generation.findMany({
      where: {
        userId: session.user.id,
      },
      orderBy: {
        createdAt: 'desc',
      },
      include: {
        project: true,
      },
    });

    return NextResponse.json({ generations });
  } catch (error: any) {
    console.error('Error fetching vibes:', error);
    return NextResponse.json(
      { error: 'Failed to fetch vibes', details: error.message },
      { status: 500 }
    );
  }
}

// POST - Save a new vibe
export async function POST(request: NextRequest) {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const {
      projectName,
      inputType,
      inputData,
      emotionalDna,
      brandIdentity,
      marketingCopy,
      productMockups,
      websiteTheme,
    } = body;

    // Create or get project
    let project = await prisma.project.findFirst({
      where: {
        userId: session.user.id,
        name: projectName || 'Untitled Project',
      },
    });

    if (!project) {
      project = await prisma.project.create({
        data: {
          userId: session.user.id,
          name: projectName || 'Untitled Project',
          description: marketingCopy?.tagline || '',
        },
      });
    }

    // Create generation
    const generation = await prisma.generation.create({
      data: {
        projectId: project.id,
        userId: session.user.id,
        inputType,
        inputData,
        emotionalDna,
        brandIdentity,
        marketingCopy,
        productMockups,
        websiteTheme,
        status: 'completed',
      },
    });

    return NextResponse.json(
      {
        success: true,
        generation: {
          id: generation.id,
          projectId: generation.projectId,
          createdAt: generation.createdAt,
        },
      },
      { status: 201 }
    );
  } catch (error: any) {
    console.error('Error saving vibe:', error);
    return NextResponse.json(
      { error: 'Failed to save vibe', details: error.message },
      { status: 500 }
    );
  }
}

// DELETE - Delete a vibe
export async function DELETE(request: NextRequest) {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json({ error: 'Generation ID required' }, { status: 400 });
    }

    // Verify ownership
    const generation = await prisma.generation.findUnique({
      where: { id },
    });

    if (!generation || generation.userId !== session.user.id) {
      return NextResponse.json({ error: 'Not found or unauthorized' }, { status: 404 });
    }

    await prisma.generation.delete({
      where: { id },
    });

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error('Error deleting vibe:', error);
    return NextResponse.json(
      { error: 'Failed to delete vibe', details: error.message },
      { status: 500 }
    );
  }
}
