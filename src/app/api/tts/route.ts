import { NextRequest, NextResponse } from 'next/server';
import { generateSpeech, VOICES } from '@/lib/tts';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { text, voice } = body;

    // Validate input
    if (!text || typeof text !== 'string') {
      return NextResponse.json(
        { error: 'Text is required and must be a string' },
        { status: 400 }
      );
    }

    if (text.length > 5000) {
      return NextResponse.json(
        { error: 'Text is too long (max 5000 characters)' },
        { status: 400 }
      );
    }

    // Generate speech
    const audioUrl = await generateSpeech(text, {
      voice: voice || VOICES.AVA_NEURAL,
    });

    return NextResponse.json({
      success: true,
      audioUrl,
      text,
      voice: voice || VOICES.AVA_NEURAL,
    });
  } catch (error) {
    console.error('Error in TTS API:', error);
    return NextResponse.json(
      {
        error: 'Failed to generate speech',
        details: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}

// GET endpoint to list available voices
export async function GET() {
  return NextResponse.json({
    voices: Object.entries(VOICES).map(([key, value]) => ({
      key,
      value,
    })),
  });
}
