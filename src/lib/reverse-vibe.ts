/**
 * Reverse Vibe Check - Product → Melody
 * Analyzes product images and generates matching melodies
 */

import { generateText } from './openai';

export interface ProductAnalysis {
  colors: string[];
  style: string; // modern, vintage, minimalist, etc.
  mood: string; // calm, energetic, professional, playful
  energy: number; // 0-100
  tempo: number; // BPM
  tonality: string; // major, minor
  instruments: string[]; // piano, guitar, synth, etc.
  melodyPattern: string; // rising, falling, repetitive, complex
}

/**
 * Analyze a product image to extract musical DNA
 */
export async function analyzeProductForMelody(
  imageData: string
): Promise<ProductAnalysis> {
  const prompt = `You are a musical AI that analyzes products and translates them into musical characteristics.

Analyze this product image and determine what kind of melody would match it.

Consider:
- Visual colors and how they map to musical notes/moods
- Product style and its musical equivalent (modern = electronic, vintage = acoustic)
- Overall vibe and energy level
- Target tempo based on visual dynamics

Output a JSON object with this exact structure:
{
  "colors": ["#hex1", "#hex2", ...],
  "style": "modern/vintage/minimalist/bold/etc",
  "mood": "calm/energetic/professional/playful/mysterious/etc",
  "energy": 75,
  "tempo": 120,
  "tonality": "major or minor",
  "instruments": ["piano", "synth", ...],
  "melodyPattern": "rising/falling/repetitive/complex"
}

Be creative in translating visual elements to musical ones. For example:
- Bright colors → Higher notes, major keys
- Dark colors → Lower notes, minor keys
- Sharp edges → Staccato, percussive
- Smooth curves → Legato, flowing
- Minimalist → Simple, sparse melody
- Complex → Rich, layered composition`;

  try {
    const response = await generateText(prompt, {
      temperature: 1,
      maxCompletionTokens: 800,
    });

    const analysis = JSON.parse(response);
    return analysis;
  } catch (error) {
    console.error('Error analyzing product:', error);
    throw new Error('Failed to analyze product for melody');
  }
}

/**
 * Generate melody description based on product analysis
 */
export async function generateMelodyDescription(
  analysis: ProductAnalysis
): Promise<string> {
  const prompt = `Based on this musical analysis of a product, create a detailed description of the melody:

Musical DNA:
- Style: ${analysis.style}
- Mood: ${analysis.mood}
- Energy: ${analysis.energy}/100
- Tempo: ${analysis.tempo} BPM
- Tonality: ${analysis.tonality}
- Instruments: ${analysis.instruments.join(', ')}
- Pattern: ${analysis.melodyPattern}
- Colors: ${analysis.colors.join(', ')}

Write a 2-3 sentence description of what this melody would sound like. Be evocative and specific.
Example: "A flowing piano melody in C major at 90 BPM, with gentle arpeggios that rise and fall like ocean waves. Soft synth pads create an atmospheric backdrop, while occasional acoustic guitar plucks add warmth."`;

  try {
    const description = await generateText(prompt, {
      temperature: 1,
      maxCompletionTokens: 200,
    });

    return description.trim();
  } catch (error) {
    console.error('Error generating melody description:', error);
    throw new Error('Failed to generate melody description');
  }
}

/**
 * Generate ABC notation for the melody
 * ABC notation is a simple text-based music notation format
 */
export async function generateABCNotation(
  analysis: ProductAnalysis
): Promise<string> {
  const prompt = `Create ABC music notation for a melody based on these characteristics:

Musical DNA:
- Tonality: ${analysis.tonality}
- Tempo: ${analysis.tempo} BPM
- Pattern: ${analysis.melodyPattern}
- Mood: ${analysis.mood}
- Energy: ${analysis.energy}/100

Generate ABC notation for a short 8-16 bar melody. Use proper ABC syntax.

Example format:
X:1
T:Product Melody
M:4/4
L:1/8
Q:1/4=${analysis.tempo}
K:${analysis.tonality === 'major' ? 'C' : 'Am'}
[melody notes here]

Keep it simple, beautiful, and matching the ${analysis.mood} mood.
Use notes that create a ${analysis.melodyPattern} pattern.`;

  try {
    const abcNotation = await generateText(prompt, {
      temperature: 1,
      maxCompletionTokens: 500,
    });

    return abcNotation.trim();
  } catch (error) {
    console.error('Error generating ABC notation:', error);
    throw new Error('Failed to generate ABC notation');
  }
}

/**
 * Convert musical notes to frequencies for audio generation
 */
export function noteToFrequency(note: string): number {
  const noteMap: { [key: string]: number } = {
    C: 261.63,
    'C#': 277.18,
    D: 293.66,
    'D#': 311.13,
    E: 329.63,
    F: 349.23,
    'F#': 369.99,
    G: 392.0,
    'G#': 415.3,
    A: 440.0,
    'A#': 466.16,
    B: 493.88,
  };

  return noteMap[note] || 440.0;
}
