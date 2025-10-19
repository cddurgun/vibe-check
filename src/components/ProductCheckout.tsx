'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { PRODUCTS, formatPrice, ProductType } from '@/lib/stripe';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';

interface ProductCheckoutProps {
  vibeId?: string;
  productMockups?: Array<{ type: string; imageUrl: string; description: string }>;
}

export default function ProductCheckout({ vibeId, productMockups = [] }: ProductCheckoutProps) {
  const { data: session } = useSession();
  const router = useRouter();
  const [selectedProduct, setSelectedProduct] = useState<ProductType | null>(null);
  const [isCheckingOut, setIsCheckingOut] = useState(false);

  const handleCheckout = async (productType: ProductType) => {
    if (!session) {
      router.push('/signin?callbackUrl=/results');
      return;
    }

    if (!vibeId) {
      alert('Please save your vibe first before purchasing products.');
      return;
    }

    setIsCheckingOut(true);
    setSelectedProduct(productType);

    try {
      const response = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productType,
          vibeId,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to create checkout session');
      }

      const data = await response.json();

      // Redirect to Stripe Checkout
      if (data.url) {
        window.location.href = data.url;
      }
    } catch (error) {
      console.error('Checkout error:', error);
      alert('Failed to start checkout. Please try again.');
      setIsCheckingOut(false);
      setSelectedProduct(null);
    }
  };

  const productsList: Array<{ type: ProductType; emoji: string }> = [
    { type: 'tshirt', emoji: '👕' },
    { type: 'mug', emoji: '☕' },
    { type: 'poster', emoji: '🖼️' },
    { type: 'candle', emoji: '🕯️' },
  ];

  return (
    <div className="space-y-6">
      <div className="text-center mb-8">
        <h2 className="text-3xl font-bold mb-2">Bring Your Vibe to Life</h2>
        <p className="text-muted-foreground">
          Order physical products featuring your unique vibe design
        </p>
      </div>

      {/* Individual Products */}
      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
        {productsList.map((item, index) => {
          const product = PRODUCTS[item.type];
          const mockup = productMockups.find(m => m.type === item.type);

          return (
            <motion.div
              key={item.type}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="bg-card rounded-lg border border-border overflow-hidden hover:border-primary/50 transition-all"
            >
              {/* Product Image */}
              <div className="aspect-square bg-secondary/20 flex items-center justify-center text-6xl">
                {mockup?.imageUrl ? (
                  <img
                    src={mockup.imageUrl}
                    alt={product.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <span>{item.emoji}</span>
                )}
              </div>

              {/* Product Info */}
              <div className="p-4">
                <h3 className="font-semibold mb-1">{product.name}</h3>
                <p className="text-sm text-muted-foreground mb-3 line-clamp-2">
                  {product.description}
                </p>

                <div className="flex items-center justify-between">
                  <span className="text-lg font-bold">{formatPrice(product.price)}</span>
                  <button
                    onClick={() => handleCheckout(item.type)}
                    disabled={isCheckingOut}
                    className="px-4 py-2 bg-primary text-primary-foreground rounded-lg text-sm font-semibold hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isCheckingOut && selectedProduct === item.type ? (
                      <span className="flex items-center gap-2">
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-current" />
                        Loading...
                      </span>
                    ) : (
                      'Buy Now'
                    )}
                  </button>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Bundle Offer */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="bg-gradient-to-r from-primary/10 to-secondary/10 rounded-lg border-2 border-primary/30 p-6"
      >
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-3xl">🎁</span>
              <h3 className="text-2xl font-bold">Complete Vibe Bundle</h3>
            </div>
            <p className="text-muted-foreground mb-2">
              Get all 4 products and save 30%! Everything you need to fully express your vibe.
            </p>
            <div className="flex items-center gap-3">
              <span className="text-sm text-muted-foreground line-through">
                {formatPrice(
                  PRODUCTS.tshirt.price +
                    PRODUCTS.mug.price +
                    PRODUCTS.poster.price +
                    PRODUCTS.candle.price
                )}
              </span>
              <span className="text-3xl font-bold text-primary">
                {formatPrice(PRODUCTS.bundle.price)}
              </span>
              <span className="px-3 py-1 bg-primary text-primary-foreground rounded-full text-sm font-semibold">
                Save 30%
              </span>
            </div>
          </div>

          <button
            onClick={() => handleCheckout('bundle')}
            disabled={isCheckingOut}
            className="px-8 py-4 bg-primary text-primary-foreground rounded-lg font-semibold text-lg hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap"
          >
            {isCheckingOut && selectedProduct === 'bundle' ? (
              <span className="flex items-center gap-2">
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-current" />
                Loading...
              </span>
            ) : (
              'Buy Bundle'
            )}
          </button>
        </div>
      </motion.div>

      {/* Security Badge */}
      <div className="text-center text-sm text-muted-foreground">
        <p className="flex items-center justify-center gap-2">
          🔒 Secure checkout powered by Stripe
        </p>
      </div>
    </div>
  );
}
