import { createHash } from 'crypto';

interface CacheEntry<T> {
  data: T;
  expiresAt: number;
}

/**
 * In-memory cache with TTL support
 * For production with multiple instances, consider using Redis/Upstash
 */
class Cache {
  private store = new Map<string, CacheEntry<any>>();

  /**
   * Get a value from cache
   * @returns The cached value or undefined if not found or expired
   */
  get<T>(key: string): T | undefined {
    const entry = this.store.get(key);

    if (!entry) {
      return undefined;
    }

    // Check if expired
    if (Date.now() > entry.expiresAt) {
      this.store.delete(key);
      return undefined;
    }

    return entry.data as T;
  }

  /**
   * Set a value in cache with TTL
   * @param key - Cache key
   * @param data - Data to cache
   * @param ttl - Time to live in milliseconds
   */
  set<T>(key: string, data: T, ttl: number): void {
    this.store.set(key, {
      data,
      expiresAt: Date.now() + ttl,
    });
  }

  /**
   * Check if a key exists and is not expired
   */
  has(key: string): boolean {
    return this.get(key) !== undefined;
  }

  /**
   * Delete a specific key from cache
   */
  delete(key: string): void {
    this.store.delete(key);
  }

  /**
   * Clear all cache entries
   */
  clear(): void {
    this.store.clear();
  }

  /**
   * Get cache statistics
   */
  getStats() {
    return {
      size: this.store.size,
      keys: Array.from(this.store.keys()),
    };
  }
}

// Singleton cache instance
export const cache = new Cache();

/**
 * Cleanup expired entries every 10 minutes to prevent memory leaks
 */
setInterval(() => {
  const now = Date.now();
  let cleaned = 0;

  for (const [key, entry] of cache['store'].entries()) {
    if (now > entry.expiresAt) {
      cache.delete(key);
      cleaned++;
    }
  }

  if (cleaned > 0) {
    console.log(`🧹 Cache cleanup: removed ${cleaned} expired entries`);
  }
}, 10 * 60 * 1000);

/**
 * Create a cache key from input data
 * @param prefix - Key prefix for organization
 * @param data - Data to hash
 */
export function createCacheKey(prefix: string, data: any): string {
  const dataString = typeof data === 'string' ? data : JSON.stringify(data);
  const hash = createHash('sha256').update(dataString).digest('hex').substring(0, 16);
  return `${prefix}:${hash}`;
}

/**
 * Cache decorator function for async functions
 * @param fn - Function to cache
 * @param keyPrefix - Cache key prefix
 * @param ttl - Time to live in milliseconds
 */
export function withCache<T extends (...args: any[]) => Promise<any>>(
  fn: T,
  keyPrefix: string,
  ttl: number
): T {
  return (async (...args: Parameters<T>): Promise<ReturnType<T>> => {
    const cacheKey = createCacheKey(keyPrefix, args);

    // Check cache first
    const cached = cache.get<ReturnType<T>>(cacheKey);
    if (cached !== undefined) {
      console.log(`✅ Cache hit: ${cacheKey}`);
      return cached;
    }

    // Execute function and cache result
    console.log(`❌ Cache miss: ${cacheKey}`);
    const result = await fn(...args);
    cache.set(cacheKey, result, ttl);

    return result;
  }) as T;
}

/**
 * Predefined TTL values for common use cases
 */
export const CacheTTL = {
  /** 5 minutes - for frequently changing data */
  SHORT: 5 * 60 * 1000,

  /** 1 hour - for moderately stable data */
  MEDIUM: 60 * 60 * 1000,

  /** 24 hours - for stable data */
  LONG: 24 * 60 * 60 * 1000,

  /** 7 days - for rarely changing data */
  WEEK: 7 * 24 * 60 * 60 * 1000,
};

/**
 * Get or set cache value with a factory function
 * @param key - Cache key
 * @param factory - Function to create value if not in cache
 * @param ttl - Time to live in milliseconds
 */
export async function getOrSet<T>(
  key: string,
  factory: () => Promise<T>,
  ttl: number
): Promise<T> {
  // Check cache first
  const cached = cache.get<T>(key);
  if (cached !== undefined) {
    return cached;
  }

  // Create and cache value
  const value = await factory();
  cache.set(key, value, ttl);

  return value;
}
