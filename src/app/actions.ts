'use server';
import { createClient } from '@/utils/supabase/server';
import { nanoid } from 'nanoid';
import { redis } from '@/utils/redis';
import type { Link } from '@/types/database';
import { getUserFriendlyError } from '@/lib/errorMessages';
import { validateAndNormalizeUrl } from '@/lib/urlValidation';
import { linkCreationLimiter } from '@/lib/rateLimit';

export async function createShortLink(formData: FormData) {
  const supabase = await createClient();
  const longUrl = formData.get('url') as string;

  if (!longUrl) {
    return { error: 'Please enter a web address to shorten' };
  }

  // Get user for rate limiting
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return { error: 'Please sign in to create short links' };
  }

  // Rate limiting: 10 requests per 60 seconds per user
  const { success: rateLimitSuccess, reset } = await linkCreationLimiter.limit(user.id);

  if (!rateLimitSuccess) {
    return {
      error: `Too many requests. Please try again after ${new Date(reset).toLocaleTimeString()}.`,
    };
  }

  // Validate and normalize URL with security checks
  const urlValidation = validateAndNormalizeUrl(longUrl);
  if (!urlValidation.isValid || !urlValidation.normalizedUrl) {
    return { error: urlValidation.error || 'Please enter a valid web address' };
  }

  const normalizedUrl = urlValidation.normalizedUrl;

  // 2. Scrape Title (with SSRF protection already applied via validateAndNormalizeUrl)
  let title = 'Untitled Link';
  try {
    const res = await fetch(normalizedUrl, {
      signal: AbortSignal.timeout(3000),
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; URLShortener/1.0)',
      },
    });
    const html = await res.text();
    const titleMatch = html.match(/<title>(.*?)<\/title>/i);
    if (titleMatch && titleMatch[1]) {
      // Decode HTML entities and sanitize
      const rawTitle = titleMatch[1]
        .replace(/&amp;/g, '&')
        .replace(/&lt;/g, '<')
        .replace(/&gt;/g, '>')
        .replace(/&quot;/g, '"')
        .replace(/&#39;/g, "'")
        .replace(/&nbsp;/g, ' ')
        .trim();
      
      // Limit length and remove control characters
      title = rawTitle
        .replace(/[\x00-\x1F\x7F]/g, '')
        .substring(0, 200)
        .trim() || 'Untitled Link';
    }
  } catch (e: unknown) {
    // Only log in development
    if (process.env.NODE_ENV === 'development') {
      const errorMessage = e instanceof Error ? e.message : 'Unknown error';
      console.error('Title scrape failed:', errorMessage);
    }
  }

  // 3. Generate Key with Collision Retry
  let attempts = 0;
  let shortKey = nanoid(6);
  let link: Link | null = null;
  let error: { message: string; code?: string } | null = null;

  while (attempts < 5) {
    const { data, error: insertError } = await supabase
      .from('links')
      .insert({
        long_url: normalizedUrl,
        short_key: shortKey,
        user_id: user.id,
        title,
      })
      .select()
      .single();

    if (!insertError && data) {
      link = data;
      break;
    }

    // If it's a unique constraint error, try again with a new key
    if (insertError?.code === '23505') {
      shortKey = nanoid(6);
      attempts++;
    } else {
      error = insertError;
      break;
    }
  }

  if (error) {
    return { error: getUserFriendlyError(error.message) };
  }

  if (!link) {
    return { error: 'We couldn&apos;t create your link right now. Please try again in a moment.' };
  }

  // Warm the cache
  await redis.set(`link:${shortKey}`, normalizedUrl, { ex: 86400 });

  return { data: link };
}

export async function updateLink(id: string, newUrl: string, key: string, version: number) {
  const supabase = await createClient();

  // 1. Get User
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();
  if (authError || !user) {
    return { error: 'Please sign in to continue' };
  }

  // Validate and normalize URL with security checks
  const urlValidation = validateAndNormalizeUrl(newUrl);
  if (!urlValidation.isValid || !urlValidation.normalizedUrl) {
    return { error: urlValidation.error || 'Please enter a valid web address' };
  }

  const normalizedUrl = urlValidation.normalizedUrl;

  // 2. Update Supabase with optimistic locking
  const { data, error } = await supabase
    .from('links')
    .update({
      long_url: normalizedUrl,
      version: version + 1,
    })
    .eq('id', id)
    .eq('version', version)
    .eq('user_id', user.id)
    .select()
    .single();

  if (error) {
    return { error: getUserFriendlyError(error.message) };
  }

  if (!data) {
    return {
      error:
        'We couldn&apos;t update your link. It may have been changed. Please refresh and try again.',
    };
  }

  // 3. Clear the Redis Cache!
  await redis.del(`link:${key}`);

  // Warm cache with new URL
  await redis.set(`link:${key}`, normalizedUrl, { ex: 86400 });

  return { data };
}

export async function deleteLink(id: string, key: string) {
  const supabase = await createClient();

  // 1. Get User
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();
  if (authError || !user) {
    return { error: 'Please sign in to continue' };
  }

  // 2. Delete from Supabase (cascade will handle clicks)
  const { error } = await supabase.from('links').delete().eq('id', id).eq('user_id', user.id);

  if (error) {
    return { error: getUserFriendlyError(error.message) };
  }

  // 3. Clear the Redis Cache!
  await redis.del(`link:${key}`);

  return { success: true };
}

export async function getLinks() {
  const supabase = await createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();
  if (authError || !user) {
    return { error: 'Please sign in to view your links', data: null };
  }

  const { data: links, error } = await supabase
    .from('links')
    .select('*')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false });

  if (error) {
    return { error: getUserFriendlyError(error.message), data: null };
  }

  return { data: links, error: null };
}
