import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { createCheckoutSession, ProductType } from '@/lib/stripe';

export async function POST(request: NextRequest) {
  try {
    // Check authentication
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { productType, vibeId } = body;

    // Validate input
    if (!productType || !vibeId) {
      return NextResponse.json(
        { error: 'Missing required fields: productType, vibeId' },
        { status: 400 }
      );
    }

    // Get the base URL for redirect
    const baseUrl = process.env.NEXTAUTH_URL || 'http://localhost:3001';

    // Create Stripe checkout session
    const checkoutSession = await createCheckoutSession({
      productType: productType as ProductType,
      vibeId,
      userId: session.user.id,
      successUrl: `${baseUrl}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
      cancelUrl: `${baseUrl}/results`,
    });

    return NextResponse.json({
      success: true,
      sessionId: checkoutSession.id,
      url: checkoutSession.url,
    });
  } catch (error) {
    console.error('Error creating checkout session:', error);
    return NextResponse.json(
      {
        error: 'Failed to create checkout session',
        details: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}
