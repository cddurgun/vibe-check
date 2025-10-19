import { NextRequest, NextResponse } from 'next/server';
import { analyzePhoto, analyzeVoice, analyzeDrawing, analyzeAudio } from '@/lib/emotional-dna';
import { rateLimiters } from '@/lib/rate-limit';
import { analyzeInputSchema } from '@/lib/validation';

export async function POST(request: NextRequest) {
  // Apply rate limiting (10 requests per minute)
  return rateLimiters.standard(request, async () => {
    try {
      const body = await request.json();

      // Validate input with Zod schema
      const validationResult = analyzeInputSchema.safeParse(body);
      if (!validationResult.success) {
        return NextResponse.json(
          {
            error: 'Invalid input',
            details: validationResult.error.flatten(),
          },
          { status: 400 }
        );
      }

      const { inputType, inputData } = validationResult.data;

      let emotionalDna;

      switch (inputType) {
        case 'photo':
          emotionalDna = await analyzePhoto(inputData);
          break;

        case 'voice':
          emotionalDna = await analyzeVoice(inputData);
          break;

        case 'drawing':
          emotionalDna = await analyzeDrawing(inputData);
          break;

        case 'audio':
          // For audio, we expect a base64 encoded audio file
          // In a production app, you'd handle file upload differently
          emotionalDna = await analyzeAudio(inputData);
          break;
      }

      return NextResponse.json({
        success: true,
        emotionalDna,
      });
    } catch (error: any) {
      console.error('Error analyzing input:', error);
      return NextResponse.json(
        { error: 'Failed to analyze input', details: error.message },
        { status: 500 }
      );
    }
  });
}
