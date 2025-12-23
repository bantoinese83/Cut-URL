'use server';

import { authLimiter } from '@/lib/rateLimit';
import { headers } from 'next/headers';

/**
 * Server action to check rate limit for authentication
 * Rate limiting must be done server-side
 */
export async function checkAuthRateLimit(): Promise<{
  success: boolean;
  reset?: number;
  error?: string;
}> {
  const headersList = await headers();
  const ip = headersList.get('x-forwarded-for') || headersList.get('x-real-ip') || 'unknown';

  const { success, reset } = await authLimiter.limit(ip);

  if (!success) {
    return {
      success: false,
      reset,
      error: `Too many login attempts. Please try again after ${new Date(reset).toLocaleTimeString()}.`,
    };
  }

  return { success: true };
}
