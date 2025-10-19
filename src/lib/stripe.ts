/**
 * Stripe Configuration and Utilities
 * Handles payment processing and checkout sessions
 */

import Stripe from 'stripe';

// Initialize Stripe with secret key
export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || '', {
  apiVersion: '2025-02-24.acacia',
  typescript: true,
});

// Product pricing (in cents)
export const PRODUCT_PRICES = {
  TSHIRT: 2999, // $29.99
  MUG: 1499, // $14.99
  POSTER: 1999, // $19.99
  CANDLE: 2499, // $24.99
  BUNDLE: 6999, // $69.99 (all 4 products)
} as const;

// Product configurations
export const PRODUCTS = {
  tshirt: {
    name: 'Custom T-Shirt',
    description: 'Premium quality t-shirt with your unique vibe design',
    price: PRODUCT_PRICES.TSHIRT,
    image: '/images/products/tshirt.jpg',
  },
  mug: {
    name: 'Custom Mug',
    description: 'Ceramic mug featuring your brand colors and design',
    price: PRODUCT_PRICES.MUG,
    image: '/images/products/mug.jpg',
  },
  poster: {
    name: 'Custom Poster',
    description: 'High-quality poster showcasing your vibe',
    price: PRODUCT_PRICES.POSTER,
    image: '/images/products/poster.jpg',
  },
  candle: {
    name: 'Custom Scented Candle',
    description: 'Handcrafted candle that matches your vibe mood',
    price: PRODUCT_PRICES.CANDLE,
    image: '/images/products/candle.jpg',
  },
  bundle: {
    name: 'Complete Vibe Bundle',
    description: 'All 4 products with your custom vibe design',
    price: PRODUCT_PRICES.BUNDLE,
    image: '/images/products/bundle.jpg',
  },
} as const;

export type ProductType = keyof typeof PRODUCTS;

/**
 * Create a Stripe checkout session
 */
export async function createCheckoutSession({
  productType,
  vibeId,
  userId,
  successUrl,
  cancelUrl,
}: {
  productType: ProductType;
  vibeId: string;
  userId: string;
  successUrl: string;
  cancelUrl: string;
}): Promise<Stripe.Checkout.Session> {
  const product = PRODUCTS[productType];

  const session = await stripe.checkout.sessions.create({
    mode: 'payment',
    payment_method_types: ['card'],
    line_items: [
      {
        price_data: {
          currency: 'usd',
          product_data: {
            name: product.name,
            description: product.description,
            // In production, you'd upload the generated image to Stripe
            // images: [product.image],
          },
          unit_amount: product.price,
        },
        quantity: 1,
      },
    ],
    metadata: {
      productType,
      vibeId,
      userId,
    },
    success_url: successUrl,
    cancel_url: cancelUrl,
    customer_email: undefined, // Will be filled if user is logged in
  });

  return session;
}

/**
 * Verify Stripe webhook signature
 */
export function constructWebhookEvent(
  payload: string | Buffer,
  signature: string
): Stripe.Event {
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

  if (!webhookSecret) {
    throw new Error('Missing STRIPE_WEBHOOK_SECRET');
  }

  return stripe.webhooks.constructEvent(payload, signature, webhookSecret);
}

/**
 * Format price for display
 */
export function formatPrice(amountInCents: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(amountInCents / 100);
}
