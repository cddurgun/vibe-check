import { generateText } from './openai';

export interface EmotionalDNA {
  colors: string[]; // Hex color codes
  mood: string; // "energetic" | "calm" | "nostalgic" | etc.
  tempo: number; // 0-100
  energy: number; // 0-100
  era: string; // "vintage" | "modern" | "futuristic" | etc.
  keywords: string[]; // Descriptive keywords
  atmosphere?: string; // Optional atmosphere description
  lighting?: string; // Optional lighting description
}

/**
 * Input type for analysis
 */
type AnalysisInputType = 'audio' | 'photo' | 'voice' | 'drawing';

/**
 * Configuration for analyzing different input types
 */
interface AnalysisConfig {
  type: AnalysisInputType;
  data: string | Blob;
}

/**
 * Get default emotional DNA fallback
 */
function getDefaultEmotionalDNA(): EmotionalDNA {
  return {
    colors: ['#667eea', '#764ba2', '#f093fb', '#4facfe', '#43e97b'],
    mood: 'neutral',
    tempo: 50,
    energy: 50,
    era: 'modern',
    keywords: ['smooth', 'balanced', 'contemporary', 'pleasant', 'harmonious'],
  };
}

/**
 * Build analysis prompt based on input type
 */
function buildAnalysisPrompt(config: AnalysisConfig): string {
  const baseInstructions = `Extract and return a JSON object with:
- colors: array of 5-7 hex colors
- mood: one-word mood descriptor
- tempo: {tempo_desc} (0-100)
- energy: energy level (0-100)
- era: time period vibe (vintage/modern/futuristic/etc)
- keywords: array of 5 descriptive keywords
- atmosphere: overall atmosphere description`;

  const prompts: Record<AnalysisInputType, string> = {
    audio: `Analyze this audio and create an emotional DNA profile. The audio might be humming, singing, or ambient sounds.

${baseInstructions.replace('{tempo_desc}', 'tempo/pace rating')}

Base color selection on:
- High tempo → warm colors
- Low tempo → cool colors
- High energy → bright, saturated colors
- Low energy → muted, soft colors`,

    photo: `Analyze this image and create an emotional DNA profile.

${baseInstructions.replace('{tempo_desc}', 'rhythm/flow sensation')}
- lighting: lighting description

Image data: ${config.data}`,

    voice: `Analyze this feeling/description and create an emotional DNA profile: "${config.data}"

${baseInstructions.replace('{tempo_desc}', 'pace/rhythm sensation')}

Return only valid JSON.`,

    drawing: `Analyze this hand-drawn sketch and create an emotional DNA profile.

${baseInstructions.replace('{tempo_desc}', 'flow/movement sensation')}

Drawing data: ${config.data}`,
  };

  return prompts[config.type];
}

/**
 * Core analysis function that handles all input types
 * Eliminates code duplication across analyze functions
 */
async function analyzeInput(config: AnalysisConfig): Promise<EmotionalDNA> {
  const prompt = buildAnalysisPrompt(config);

  try {
    const response = await generateText(prompt, {
      temperature: 1, // GPT-5-mini only supports temperature=1
    });

    return JSON.parse(response);
  } catch (error) {
    console.error(`Failed to analyze ${config.type}:`, error);
    return getDefaultEmotionalDNA();
  }
}

/**
 * Analyze audio input and extract emotional DNA
 */
export async function analyzeAudio(audioData: string | Blob): Promise<EmotionalDNA> {
  return analyzeInput({ type: 'audio', data: audioData });
}

/**
 * Analyze photo input and extract emotional DNA
 */
export async function analyzePhoto(imageData: string): Promise<EmotionalDNA> {
  return analyzeInput({ type: 'photo', data: imageData });
}

/**
 * Analyze voice/text input and extract emotional DNA
 */
export async function analyzeVoice(text: string): Promise<EmotionalDNA> {
  return analyzeInput({ type: 'voice', data: text });
}

/**
 * Analyze drawing/scribble input and extract emotional DNA
 */
export async function analyzeDrawing(drawingData: string): Promise<EmotionalDNA> {
  return analyzeInput({ type: 'drawing', data: drawingData });
}

/**
 * Merge multiple emotional DNAs into one coherent profile
 */
export async function mergeEmotionalDNA(
  dnas: EmotionalDNA[]
): Promise<EmotionalDNA> {
  if (dnas.length === 0) {
    throw new Error('No emotional DNAs to merge');
  }

  if (dnas.length === 1) {
    return dnas[0];
  }

  const prompt = `Merge these emotional DNA profiles into one coherent, harmonious profile:

${JSON.stringify(dnas, null, 2)}

Create a unified emotional DNA that:
1. Blends colors harmoniously (pick best 5-7 colors across all inputs)
2. Synthesizes mood into one cohesive descriptor
3. Averages tempo and energy intelligently
4. Chooses the most appropriate era
5. Combines keywords into 5 most relevant ones
6. Creates a unified atmosphere description

Return only valid JSON with the same structure as the inputs.`;

  try {
    const response = await generateText(prompt, {
      temperature: 1, // GPT-5-mini only supports temperature=1
      maxCompletionTokens: 500,
    });

    return JSON.parse(response);
  } catch (error) {
    // Fallback: simple averaging
    return {
      colors: dnas.flatMap((d) => d.colors).slice(0, 7),
      mood: dnas[0].mood,
      tempo: Math.round(
        dnas.reduce((sum, d) => sum + d.tempo, 0) / dnas.length
      ),
      energy: Math.round(
        dnas.reduce((sum, d) => sum + d.energy, 0) / dnas.length
      ),
      era: dnas[0].era,
      keywords: dnas.flatMap((d) => d.keywords).slice(0, 5),
    };
  }
}

/**
 * Generate a text description of the emotional DNA for use in prompts
 */
export function emotionalDNAToPrompt(dna: EmotionalDNA): string {
  return `A ${dna.mood} ${dna.era} aesthetic with ${dna.energy > 70 ? 'high' : dna.energy > 40 ? 'moderate' : 'low'} energy and ${dna.tempo > 70 ? 'fast' : dna.tempo > 40 ? 'medium' : 'slow'} tempo. Color palette: ${dna.colors.join(', ')}. Keywords: ${dna.keywords.join(', ')}. ${dna.atmosphere ? 'Atmosphere: ' + dna.atmosphere + '.' : ''}`;
}
