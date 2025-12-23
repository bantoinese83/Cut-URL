import { Ratelimit } from '@upstash/ratelimit';
import { Redis } from '@upstash/redis';
import { env } from '@/lib/env';

// Initialize Redis instance for rate limiting
const redis = new Redis({
  url: env.UPSTASH_REDIS_REST_URL,
  token: env.UPSTASH_REDIS_REST_TOKEN,
});

/**
 * Rate limiter for link creation (10 requests per 60 seconds per user)
 */
export const linkCreationLimiter = new Ratelimit({
  redis,
  limiter: Ratelimit.slidingWindow(10, '60 s'),
  analytics: true,
  prefix: '@ratelimit/link-creation',
});

/**
 * Rate limiter for redirects (100 requests per 10 seconds per IP)
 */
export const redirectLimiter = new Ratelimit({
  redis,
  limiter: Ratelimit.slidingWindow(100, '10 s'),
  analytics: true,
  prefix: '@ratelimit/redirects',
});

/**
 * Rate limiter for authentication (5 attempts per 15 minutes per IP)
 */
export const authLimiter = new Ratelimit({
  redis,
  limiter: Ratelimit.slidingWindow(5, '15 m'),
  analytics: true,
  prefix: '@ratelimit/auth',
});

/**
 * Rate limiter for general API endpoints (30 requests per minute per IP)
 */
export const apiLimiter = new Ratelimit({
  redis,
  limiter: Ratelimit.slidingWindow(30, '60 s'),
  analytics: true,
  prefix: '@ratelimit/api',
});
