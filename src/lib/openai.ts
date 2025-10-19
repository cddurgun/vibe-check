import OpenAI from 'openai';
import { createCacheKey, getOrSet, CacheTTL } from './cache';

if (!process.env.OPENAI_API_KEY) {
  throw new Error('OPENAI_API_KEY is not set in environment variables');
}

// Sanitize API key to remove any newlines or whitespace
// that could cause "is not a legal HTTP header value" errors
const apiKey = process.env.OPENAI_API_KEY.trim().replace(/\s+/g, '');

if (!apiKey) {
  throw new Error('OPENAI_API_KEY is empty after sanitization');
}

export const openai = new OpenAI({
  apiKey,
});

// Model configurations for cost optimization
export const MODELS = {
  TEXT_MINI: 'gpt-5-mini', // $0.25/1M in, $2/1M out
  IMAGE: 'gpt-image-1-mini', // Cost-effective image model
  TRANSCRIBE: 'gpt-4o-mini-transcribe', // $0.003/minute
} as const;

/**
 * Generate text using GPT-5-mini (cost-effective)
 * OPTIMIZED: Results are cached for 1 hour to reduce API costs
 */
export async function generateText(
  prompt: string,
  options?: {
    model?: string;
    temperature?: number;
    maxCompletionTokens?: number;
  }
) {
  // Create cache key from prompt and options
  const cacheKey = createCacheKey('text', { prompt, options });

  // Try to get from cache first
  return getOrSet(
    cacheKey,
    async () => {
      const response = await openai.chat.completions.create({
        model: options?.model || MODELS.TEXT_MINI,
        messages: [{ role: 'user', content: prompt }],
        temperature: options?.temperature ?? 1, // GPT-5-mini only supports temperature=1
        max_completion_tokens: options?.maxCompletionTokens,
      });

      return response.choices[0]?.message?.content || '';
    },
    CacheTTL.MEDIUM // Cache for 1 hour
  );
}

/**
 * Generate image using gpt-image-1-mini
 * OPTIMIZED: Results are cached for 24 hours to reduce API costs
 *
 * Note: gpt-image-1-mini returns base64-encoded images, which are converted to data URLs
 * Generation takes approximately 35-60 seconds per image
 */
export async function generateImage(
  prompt: string,
  options?: {
    size?: '1024x1024' | '1024x1536' | '1536x1024';
    n?: number;
  }
) {
  // Create cache key from prompt and options
  const cacheKey = createCacheKey('image', { prompt, options });

  // Try to get from cache first
  return getOrSet(
    cacheKey,
    async () => {
      const response = await openai.images.generate({
        model: MODELS.IMAGE, // gpt-image-1-mini
        prompt,
        size: options?.size || '1024x1024',
        n: options?.n || 1,
      } as any);

      // gpt-image-1-mini returns base64-encoded images
      // Convert to data URLs for use in the app
      if (!response.data) {
        throw new Error('No image data received from API');
      }

      return response.data.map((img: any) => {
        const b64 = img.b64_json;
        if (!b64) {
          throw new Error('No base64 image data in response');
        }

        // Convert base64 to data URL
        const dataUrl = `data:image/png;base64,${b64}`;
        return {
          url: dataUrl,
          b64_json: b64,
        };
      });
    },
    CacheTTL.LONG // Cache for 24 hours
  );
}

/**
 * Analyze image and extract emotional data
 */
export async function analyzeImage(imageUrl: string) {
  const response = await openai.chat.completions.create({
    model: MODELS.TEXT_MINI,
    messages: [
      {
        role: 'user',
        content: [
          {
            type: 'text',
            text: `Analyze this image and extract its emotional signature. Return a JSON object with:
- colors: array of 5-7 dominant hex colors
- mood: overall emotional mood (one word)
- energy: energy level (0-100)
- keywords: array of 5 descriptive keywords
- lighting: lighting description
- atmosphere: overall atmosphere description`,
          },
          {
            type: 'image_url',
            image_url: { url: imageUrl },
          },
        ],
      },
    ],
    response_format: { type: 'json_object' },
  });

  const content = response.choices[0]?.message?.content;
  return content ? JSON.parse(content) : null;
}

/**
 * Transcribe audio using gpt-4o-mini-transcribe
 */
export async function transcribeAudio(audioFile: File) {
  try {
    const response = await openai.audio.transcriptions.create({
      file: audioFile,
      model: MODELS.TRANSCRIBE,
    });

    return response.text;
  } catch (error: any) {
    // Fallback to Whisper if new model not available
    if (error?.status === 404 || error?.message?.includes('model')) {
      console.warn('Falling back to Whisper');
      const response = await openai.audio.transcriptions.create({
        file: audioFile,
        model: 'whisper-1',
      });

      return response.text;
    }
    throw error;
  }
}
