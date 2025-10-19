import { NextRequest, NextResponse } from 'next/server';
import { refineVibe, validateRefinementInstruction } from '@/lib/vibe-refiner';
import { generateCompleteVibe } from '@/lib/generators';
import {
  generateBrandIdentity,
  generateMarketingCopy,
} from '@/lib/generators';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { instruction, currentVibe } = body;

    // Validate the instruction
    const validation = validateRefinementInstruction(instruction);
    if (!validation.valid) {
      return NextResponse.json(
        { error: validation.error },
        { status: 400 }
      );
    }

    // Get the current Emotional DNA
    const currentDna = currentVibe.emotionalDna;

    // Refine the vibe based on the instruction
    const refinementResult = await refineVibe(instruction, currentDna);

    // Decide what to regenerate
    let updatedVibe;

    if (refinementResult.regenerateAll) {
      // Major changes - regenerate everything
      console.log('🔄 Regenerating complete vibe due to major changes');
      updatedVibe = await generateCompleteVibe(refinementResult.updatedDna);
    } else {
      // Minor changes - regenerate only copy/text
      console.log('✏️ Regenerating marketing copy for minor changes');
      const updatedCopy = await generateMarketingCopy(refinementResult.updatedDna);

      updatedVibe = {
        emotionalDna: refinementResult.updatedDna,
        brandIdentity: currentVibe.brandIdentity, // Keep existing
        marketingCopy: updatedCopy, // Update copy
        productMockups: currentVibe.productMockups, // Keep existing
        websiteTheme: currentVibe.websiteTheme, // Keep existing
      };
    }

    return NextResponse.json({
      success: true,
      updatedVibe,
      changes: refinementResult.changes,
      regeneratedAll: refinementResult.regenerateAll,
    });
  } catch (error) {
    console.error('Error in refine API:', error);
    return NextResponse.json(
      {
        error: 'Failed to refine vibe',
        details: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}
