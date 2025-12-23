import { createClient } from '@supabase/supabase-js';
import { env } from './env';

/**
 * Get real statistics from the database
 * All stats are transparent and based on actual data
 */
export async function getRealStats() {
  const supabase = createClient(
    env.NEXT_PUBLIC_SUPABASE_URL,
    env.SUPABASE_SERVICE_ROLE_KEY
  );

  // Get total links count
  const { count: totalLinks, error: linksError } = await supabase
    .from('links')
    .select('*', { count: 'exact', head: true });

  // Get total clicks count
  const { count: totalClicks, error: clicksError } = await supabase
    .from('clicks')
    .select('*', { count: 'exact', head: true });

  // Calculate average redirect time (if we had tracking, for now we'll use target)
  // Note: Actual redirect speed depends on Redis cache hit rate and edge network latency
  // Typical performance: <50ms with Redis cache, <200ms on cache miss

  return {
    totalLinks: totalLinks || 0,
    totalClicks: totalClicks || 0,
    linksError: linksError?.message,
    clicksError: clicksError?.message,
  };
}

/**
 * Format large numbers for display
 */
export function formatNumber(num: number): string {
  if (num >= 1000000) {
    return `${(num / 1000000).toFixed(1)}M`;
  }
  if (num >= 1000) {
    return `${(num / 1000).toFixed(1)}K`;
  }
  return num.toLocaleString();
}

/**
 * Get uptime percentage
 * Note: This is a target based on Vercel's SLA
 * For real-time uptime tracking, integrate with monitoring services (e.g., UptimeRobot, Pingdom)
 */
export function getUptimeInfo(): { value: string; note: string } {
  // Vercel's SLA is 99.99% for Pro/Enterprise plans
  // This represents the target/expected uptime, not a real-time measurement
  return {
    value: '99.99%',
    note: 'Target uptime (Vercel SLA) - Not a real-time measurement',
  };
}

/**
 * Get redirect speed info
 * Note: Actual speed varies based on cache hit rate, edge location, and network conditions
 * Typical: <50ms with Redis cache hit, <200ms on cache miss
 */
export function getRedirectSpeedInfo(): { value: string; note: string } {
  // Typical performance with Redis cache
  // Actual performance depends on:
  // - Redis cache hit rate (usually >90%)
  // - Edge network latency
  // - Geographic location
  return {
    value: '<50ms',
    note: 'Typical with Redis cache - Actual speed varies by location',
  };
}

