'use client';

import { useEffect, useState, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import Link from 'next/link';

function CheckoutSuccessContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [countdown, setCountdown] = useState(5);
  const sessionId = searchParams.get('session_id');

  useEffect(() => {
    if (!sessionId) {
      router.push('/');
      return;
    }

    // Countdown to redirect
    const timer = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          router.push('/library');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [sessionId, router]);

  if (!sessionId) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-secondary/20 flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
        className="max-w-2xl w-full"
      >
        <div className="bg-card rounded-lg border border-border p-8 md:p-12 text-center">
          {/* Success Icon */}
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2, type: 'spring', stiffness: 200 }}
            className="w-24 h-24 mx-auto mb-6 bg-green-500/10 rounded-full flex items-center justify-center"
          >
            <svg
              className="w-12 h-12 text-green-500"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M5 13l4 4L19 7"
              />
            </svg>
          </motion.div>

          {/* Success Message */}
          <h1 className="text-4xl md:text-5xl font-bold mb-4 gradient-text">
            Order Confirmed!
          </h1>
          <p className="text-xl text-muted-foreground mb-8">
            Thank you for your purchase! Your custom vibe products are on their way.
          </p>

          {/* Order Details */}
          <div className="bg-secondary/20 rounded-lg p-6 mb-8 text-left">
            <h2 className="font-semibold mb-3 text-lg">What happens next?</h2>
            <ul className="space-y-3 text-sm text-muted-foreground">
              <li className="flex items-start gap-3">
                <span className="text-lg">📧</span>
                <span>You'll receive a confirmation email with your order details</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="text-lg">🎨</span>
                <span>Our team will create your custom products with your unique vibe design</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="text-lg">📦</span>
                <span>Your order will be shipped within 3-5 business days</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="text-lg">🚚</span>
                <span>Expect delivery in 7-10 business days</span>
              </li>
            </ul>
          </div>

          {/* Session ID */}
          <div className="mb-8 p-4 bg-secondary/10 rounded-lg">
            <p className="text-xs text-muted-foreground mb-1">Order Reference</p>
            <p className="text-sm font-mono break-all">{sessionId}</p>
          </div>

          {/* Actions */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/library"
              className="px-8 py-3 bg-primary text-primary-foreground rounded-lg font-semibold hover:opacity-90 transition-opacity"
            >
              View My Vibes
            </Link>
            <Link
              href="/create"
              className="px-8 py-3 bg-secondary hover:bg-secondary/80 rounded-lg font-semibold transition-colors"
            >
              Create Another Vibe
            </Link>
          </div>

          {/* Auto Redirect */}
          <p className="mt-8 text-sm text-muted-foreground">
            Redirecting to your library in {countdown} second{countdown !== 1 ? 's' : ''}...
          </p>
        </div>
      </motion.div>
    </div>
  );
}

export default function CheckoutSuccessPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-gradient-to-b from-background to-secondary/20 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    }>
      <CheckoutSuccessContent />
    </Suspense>
  );
}
