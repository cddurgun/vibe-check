import { NextRequest, NextResponse } from 'next/server';
import { generateCompleteVibe } from '@/lib/generators';
import { rateLimiters } from '@/lib/rate-limit';
import { generateVibeSchema } from '@/lib/validation';

// Allow up to 5 minutes for image generation (gpt-image-1-mini takes ~35-60 seconds per image)
export const maxDuration = 300;

export async function POST(request: NextRequest) {
  // Apply rate limiting (3 requests per minute)
  return rateLimiters.strict(request, async () => {
    try {
      const body = await request.json();

      // Validate input with Zod schema
      const validationResult = generateVibeSchema.safeParse(body);
      if (!validationResult.success) {
        return NextResponse.json(
          {
            error: 'Invalid input',
            details: validationResult.error.flatten(),
          },
          { status: 400 }
        );
      }

      const { emotionalDna } = validationResult.data;

      console.log('🎯 Starting complete vibe generation...');
      const result = await generateCompleteVibe(emotionalDna);

      console.log('✅ Vibe generation complete!');

      return NextResponse.json({
        success: true,
        ...result,
      });
    } catch (error: any) {
      console.error('Error generating vibe:', error);
      return NextResponse.json(
        { error: 'Failed to generate vibe', details: error.message },
        { status: 500 }
      );
    }
  });
}
