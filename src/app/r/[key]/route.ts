import { Redis } from '@upstash/redis';
import { createClient } from '@supabase/supabase-js';
import { NextResponse } from 'next/server';
import { redirectLimiter } from '@/lib/rateLimit';
import {
  validateIpAddress,
  validateCountryCode,
  validateCity,
  validateUserAgent,
} from '@/lib/analyticsValidation';

export const runtime = 'edge';

// Validate environment variables for edge runtime
const UPSTASH_REDIS_REST_URL = process.env['UPSTASH_REDIS_REST_URL'];
const UPSTASH_REDIS_REST_TOKEN = process.env['UPSTASH_REDIS_REST_TOKEN'];
const SUPABASE_URL = process.env['NEXT_PUBLIC_SUPABASE_URL'];
const SUPABASE_SERVICE_ROLE_KEY = process.env['SUPABASE_SERVICE_ROLE_KEY'];

if (!UPSTASH_REDIS_REST_URL || !UPSTASH_REDIS_REST_TOKEN) {
  throw new Error('Missing Upstash Redis environment variables');
}
if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
  throw new Error('Missing Supabase environment variables');
}

// TypeScript assertion: we've validated these are strings above
const validatedRedisUrl: string = UPSTASH_REDIS_REST_URL;
const validatedRedisToken: string = UPSTASH_REDIS_REST_TOKEN;
const validatedSupabaseUrl: string = SUPABASE_URL;
const validatedSupabaseServiceKey: string = SUPABASE_SERVICE_ROLE_KEY;

// Initialize Upstash Redis (singleton pattern)
const redis = new Redis({
  url: validatedRedisUrl,
  token: validatedRedisToken,
});

// Reusable Supabase client factory for analytics
function createAnalyticsClient() {
  return createClient(validatedSupabaseUrl, validatedSupabaseServiceKey);
}

export async function GET(request: Request, { params }: { params: Promise<{ key: string }> }) {
  const { key } = await params;

  // Rate limiting: 100 requests per 10 seconds per IP
  const ip =
    request.headers.get('x-forwarded-for') || request.headers.get('x-real-ip') || 'unknown';
  const { success: rateLimitSuccess } = await redirectLimiter.limit(String(ip));

  if (!rateLimitSuccess) {
    return NextResponse.json(
      { error: 'Too many requests. Please try again later.' },
      { status: 429 }
    );
  }

  // 1. ATTEMPT CACHE HIT (Redis)
  // This usually takes <10ms
  const cachedUrl = await redis.get<string>(`link:${key}`);

  if (cachedUrl) {
    // Log analytics in the background (don't await)
    trackAnalytics(key, request, cachedUrl).catch((err) => {
      if (process.env.NODE_ENV === 'development') {
        console.error('Analytics tracking failed:', err);
      }
    });
    return NextResponse.redirect(cachedUrl, 301);
  }

  // 2. CACHE MISS -> FALLBACK TO SUPABASE
  const supabase = createAnalyticsClient();

  const { data: link, error } = await supabase
    .from('links')
    .select('id, long_url')
    .eq('short_key', key)
    .single();

  if (error || !link) {
    return NextResponse.redirect(new URL('/', request.url));
  }

  // 3. WARM CACHE (Save to Redis for 24 hours)
  // Fire and forget - don't block redirect
  redis.set(`link:${key}`, link.long_url, { ex: 86400 }).catch((err) => {
    if (process.env.NODE_ENV === 'development') {
      console.error('Cache warming failed:', err);
    }
  });

  // Track analytics in background
  trackAnalytics(key, request, link.long_url, link.id).catch((err) => {
    if (process.env.NODE_ENV === 'development') {
      console.error('Analytics tracking failed:', err);
    }
  });

  return NextResponse.redirect(link.long_url, 301);
}

// Background Worker for Analytics
// OPTIMIZATION: Batch operations and reuse client
async function trackAnalytics(key: string, req: Request, _longUrl: string, linkId?: string) {
  const supabase = createAnalyticsClient();

  // Validate and sanitize analytics data
  const rawIp = req.headers.get('x-forwarded-for') || '0.0.0.0';
  const rawCountry = req.headers.get('x-vercel-ip-country') || 'Unknown';
  const rawCity = req.headers.get('x-vercel-ip-city') || 'Unknown';
  const rawUa = req.headers.get('user-agent') || 'Unknown';

  const ip = validateIpAddress(rawIp);
  const country = validateCountryCode(rawCountry);
  const city = validateCity(rawCity);
  const ua = validateUserAgent(rawUa);

  try {
    // If we have linkId from DB query, use it; otherwise fetch it
    let finalLinkId = linkId;
    if (!finalLinkId) {
      const { data: link } = await supabase
        .from('links')
        .select('id')
        .eq('short_key', key)
        .single();
      finalLinkId = link?.id;
    }

    if (finalLinkId) {
      // OPTIMIZATION: Batch both operations in parallel
      await Promise.all([
        // Insert click record
        supabase.from('clicks').insert({
          link_id: finalLinkId,
          short_key: key,
          country,
          city,
          ip_address: ip,
          user_agent: ua,
        }),
        // Increment click count
        supabase.rpc('increment_click_count', { row_id: finalLinkId }),
      ]);
    }
  } catch (error) {
    // Only log in development to avoid console noise in production
    if (process.env.NODE_ENV === 'development') {
      console.error('Analytics tracking error:', error);
    }
    // Don't throw - analytics failures shouldn't break redirects
  }
}
