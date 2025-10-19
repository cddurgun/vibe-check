import { NextRequest, NextResponse } from "next/server";
import OpenAI from "openai";

export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  try {
    const { prompt, size } = await req.json();
    if (!prompt) {
      return NextResponse.json({ error: "Missing prompt" }, { status: 400 });
    }

    console.log('🧪 Testing gpt-image-1-mini with prompt:', prompt);
    const startTime = Date.now();

    const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
    const result = await client.images.generate({
      model: "gpt-image-1-mini", // ✅ use the mini model
      prompt,
      size: size ?? "1024x1024",
    });

    const duration = Date.now() - startTime;

    if (!result.data || !result.data[0]) {
      return NextResponse.json({ error: "No image data received" }, { status: 500 });
    }

    const b64 = result.data[0].b64_json;
    if (!b64) {
      return NextResponse.json({ error: "No image generated" }, { status: 500 });
    }

    console.log('✅ Image generated successfully in', duration, 'ms');
    console.log('📦 Base64 length:', b64.length);

    return NextResponse.json({
      success: true,
      imageDataUrl: `data:image/png;base64,${b64}`,
      duration: `${duration}ms`,
      b64Length: b64.length,
      prompt,
      size: size ?? "1024x1024",
    });
  } catch (error: any) {
    console.error('❌ Error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
