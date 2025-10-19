import { NextRequest, NextResponse } from 'next/server';
import {
  analyzeProductForMelody,
  generateMelodyDescription,
  generateABCNotation,
} from '@/lib/reverse-vibe';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { imageData, productDescription } = body;

    if (!imageData && !productDescription) {
      return NextResponse.json(
        { error: 'Either imageData or productDescription is required' },
        { status: 400 }
      );
    }

    console.log('🎵 Starting reverse vibe analysis...');

    // Step 1: Analyze product for musical DNA
    const analysis = await analyzeProductForMelody(
      imageData || productDescription
    );

    console.log('🎼 Musical DNA extracted:', analysis);

    // Step 2: Generate melody description
    const melodyDescription = await generateMelodyDescription(analysis);

    console.log('📝 Melody description generated');

    // Step 3: Generate ABC notation (optional, for advanced users)
    const abcNotation = await generateABCNotation(analysis);

    console.log('🎹 ABC notation generated');

    return NextResponse.json({
      success: true,
      analysis,
      melodyDescription,
      abcNotation,
    });
  } catch (error) {
    console.error('Error in reverse vibe API:', error);
    return NextResponse.json(
      {
        error: 'Failed to generate melody from product',
        details: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}
