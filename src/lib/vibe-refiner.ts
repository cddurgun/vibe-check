/**
 * Vibe Refinement System
 * Allows conversational refinement of generated vibes
 */

import { EmotionalDNA } from './emotional-dna';
import { generateText } from './openai';

export interface RefinementInstruction {
  instruction: string;
  currentDna: EmotionalDNA;
}

export interface RefinementResult {
  updatedDna: EmotionalDNA;
  changes: string[];
  regenerateAll: boolean;
}

/**
 * Parse natural language refinement instruction and update Emotional DNA
 */
export async function refineVibe(
  instruction: string,
  currentDna: EmotionalDNA
): Promise<RefinementResult> {
  const prompt = `You are a vibe refinement AI. Given the current vibe's Emotional DNA and a user's refinement instruction, output an updated Emotional DNA that incorporates their changes.

Current Emotional DNA:
${JSON.stringify(currentDna, null, 2)}

User's Refinement Instruction: "${instruction}"

Analyze the instruction and determine what aspects to change:
- If they say "darker", "lighter", "brighter": adjust colors and mood
- If they mention specific colors: add/replace colors in the palette
- If they say "more energetic", "calmer", "faster", "slower": adjust energy and tempo
- If they mention time periods: adjust era
- If they mention feelings/moods: adjust mood and keywords

Output a JSON object with:
{
  "updatedDna": { ... complete updated EmotionalDNA object ... },
  "changes": ["list of changes made in human-readable format"],
  "regenerateAll": true/false (true if major changes like logo, false if just copy tweaks)
}

Important:
- Keep all existing fields from the original DNA
- Only modify what the instruction asks for
- Preserve the structure exactly
- Make changes feel natural and cohesive
- If instruction is unclear, make minimal changes`;

  try {
    const response = await generateText(prompt, {
      temperature: 1, // GPT-5-mini only supports temperature=1
      maxCompletionTokens: 1500,
    });

    // Parse the AI's response
    const result = JSON.parse(response);

    return {
      updatedDna: result.updatedDna,
      changes: result.changes || [],
      regenerateAll: result.regenerateAll !== false, // Default to true for safety
    };
  } catch (error) {
    console.error('Error refining vibe:', error);
    throw new Error('Failed to process refinement instruction');
  }
}

/**
 * Common refinement patterns for quick adjustments
 */
export const REFINEMENT_EXAMPLES = [
  'Make it darker',
  'Add more gold accents',
  'Make it more energetic',
  'Use cooler colors',
  'Make it feel vintage',
  'Add purple to the palette',
  'Make it more minimalist',
  'Increase the tempo',
  'Make it calmer',
  'Add a retro 80s vibe',
  'Make it more luxurious',
  'Use warmer tones',
];

/**
 * Detect if the instruction requires voice/text input
 */
export function shouldUseVoiceInput(instruction: string): boolean {
  const voiceKeywords = [
    'tell me',
    'explain',
    'describe',
    'what',
    'how',
    'why',
    'talk about',
  ];

  return voiceKeywords.some((keyword) =>
    instruction.toLowerCase().includes(keyword)
  );
}

/**
 * Validate refinement instruction
 */
export function validateRefinementInstruction(instruction: string): {
  valid: boolean;
  error?: string;
} {
  if (!instruction || instruction.trim().length === 0) {
    return { valid: false, error: 'Instruction cannot be empty' };
  }

  if (instruction.length < 3) {
    return { valid: false, error: 'Instruction too short' };
  }

  if (instruction.length > 500) {
    return { valid: false, error: 'Instruction too long (max 500 characters)' };
  }

  return { valid: true };
}
