import { NextRequest, NextResponse } from 'next/server';

interface RateLimitConfig {
  interval: number; // Time window in milliseconds
  max: number; // Maximum requests per window
}

interface RateLimitRecord {
  count: number;
  resetAt: number;
}

/**
 * In-memory rate limit store
 * For production with multiple instances, consider using Redis/Upstash
 */
const rateLimitStore = new Map<string, RateLimitRecord>();

/**
 * Cleanup old entries every 10 minutes to prevent memory leaks
 */
setInterval(() => {
  const now = Date.now();
  for (const [key, record] of rateLimitStore.entries()) {
    if (now > record.resetAt) {
      rateLimitStore.delete(key);
    }
  }
}, 10 * 60 * 1000);

/**
 * Rate limiting middleware
 *
 * @param config - Rate limit configuration
 * @returns Middleware function that enforces rate limiting
 *
 * @example
 * ```ts
 * const limiter = rateLimit({ interval: 60 * 1000, max: 3 });
 *
 * export async function POST(request: NextRequest) {
 *   return limiter(request, async () => {
 *     // Your API logic here
 *   });
 * }
 * ```
 */
export function rateLimit({ interval, max }: RateLimitConfig) {
  return async function middleware(
    request: NextRequest,
    handler: () => Promise<NextResponse>
  ): Promise<NextResponse> {
    // Get IP address from headers (works on Vercel and other platforms)
    const ip =
      request.headers.get('x-forwarded-for')?.split(',')[0] ||
      request.headers.get('x-real-ip') ||
      'unknown';

    const pathname = request.nextUrl.pathname;
    const key = `${ip}-${pathname}`;
    const now = Date.now();

    let record = rateLimitStore.get(key);

    // Initialize or reset if window expired
    if (!record || now > record.resetAt) {
      record = { count: 0, resetAt: now + interval };
      rateLimitStore.set(key, record);
    }

    // Increment request count
    record.count++;

    // Check if limit exceeded
    if (record.count > max) {
      const retryAfter = Math.ceil((record.resetAt - now) / 1000);

      return NextResponse.json(
        {
          error: 'Rate limit exceeded',
          message: `Too many requests. Please try again in ${retryAfter} seconds.`,
          retryAfter,
        },
        {
          status: 429,
          headers: {
            'Retry-After': retryAfter.toString(),
            'X-RateLimit-Limit': max.toString(),
            'X-RateLimit-Remaining': '0',
            'X-RateLimit-Reset': record.resetAt.toString(),
          },
        }
      );
    }

    // Add rate limit headers to successful responses
    const response = await handler();

    response.headers.set('X-RateLimit-Limit', max.toString());
    response.headers.set('X-RateLimit-Remaining', (max - record.count).toString());
    response.headers.set('X-RateLimit-Reset', record.resetAt.toString());

    return response;
  };
}

/**
 * Predefined rate limiters for common use cases
 */
export const rateLimiters = {
  /** Very strict - for expensive operations (3 requests per minute) */
  strict: rateLimit({ interval: 60 * 1000, max: 3 }),

  /** Standard - for normal API endpoints (10 requests per minute) */
  standard: rateLimit({ interval: 60 * 1000, max: 10 }),

  /** Lenient - for read operations (30 requests per minute) */
  lenient: rateLimit({ interval: 60 * 1000, max: 30 }),
};
