import { NextRequest, NextResponse } from 'next/server';
import { generateImage } from '@/lib/openai';

/**
 * Test endpoint for image generation API
 * GET /api/test-image?prompt=your+prompt+here
 */
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const prompt = searchParams.get('prompt') || 'A cute baby sea otter';

    console.log('🧪 Testing image generation with prompt:', prompt);

    const startTime = Date.now();
    const images = await generateImage(prompt, {
      size: '1024x1024',
      n: 1,
    });
    const duration = Date.now() - startTime;

    console.log('✅ Image generation successful in', duration, 'ms');
    console.log('📦 Response:', {
      imageCount: images.length,
      hasUrl: !!images[0]?.url,
      hasB64: !!images[0]?.b64_json,
      urlPrefix: images[0]?.url?.substring(0, 50),
    });

    return NextResponse.json({
      success: true,
      prompt,
      duration: `${duration}ms`,
      images: images.map((img, i) => ({
        index: i,
        hasUrl: !!img.url,
        hasB64Json: !!img.b64_json,
        urlLength: img.url?.length || 0,
        b64Length: img.b64_json?.length || 0,
        // Return first 100 chars of URL for verification
        urlPreview: img.url?.substring(0, 100),
      })),
      // Return the actual image for display
      imageData: images[0],
    });
  } catch (error: any) {
    console.error('❌ Image generation test failed:', error);
    return NextResponse.json(
      {
        success: false,
        error: error.message,
        stack: process.env.NODE_ENV === 'development' ? error.stack : undefined,
      },
      { status: 500 }
    );
  }
}
