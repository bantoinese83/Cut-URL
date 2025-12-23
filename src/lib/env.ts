import { z } from 'zod';

/**
 * Environment variable validation schema
 * Ensures all required environment variables are present and valid
 */
const envSchema = z.object({
  // Supabase Configuration
  NEXT_PUBLIC_SUPABASE_URL: z.string().url('Invalid Supabase URL format'),
  NEXT_PUBLIC_SUPABASE_ANON_KEY: z.string().min(1, 'Supabase anon key is required'),
  SUPABASE_SERVICE_ROLE_KEY: z.string().min(1, 'Supabase service role key is required'),

  // Upstash Redis Configuration
  UPSTASH_REDIS_REST_URL: z.string().url('Invalid Upstash Redis URL format'),
  UPSTASH_REDIS_REST_TOKEN: z.string().min(1, 'Upstash Redis token is required'),

  // Optional: Site URL
  NEXT_PUBLIC_SITE_URL: z.string().url().optional().or(z.literal('')),
});

/**
 * Validated environment variables
 * Throws an error at startup if any required variables are missing or invalid
 * 
 * IMPORTANT: Set all required environment variables in your deployment platform (Vercel, etc.)
 * before deploying. The build will fail if these are missing.
 */
export const env = (() => {
  try {
    return envSchema.parse({
      NEXT_PUBLIC_SUPABASE_URL: process.env['NEXT_PUBLIC_SUPABASE_URL'],
      NEXT_PUBLIC_SUPABASE_ANON_KEY: process.env['NEXT_PUBLIC_SUPABASE_ANON_KEY'],
      SUPABASE_SERVICE_ROLE_KEY: process.env['SUPABASE_SERVICE_ROLE_KEY'],
      UPSTASH_REDIS_REST_URL: process.env['UPSTASH_REDIS_REST_URL'],
      UPSTASH_REDIS_REST_TOKEN: process.env['UPSTASH_REDIS_REST_TOKEN'],
      NEXT_PUBLIC_SITE_URL: process.env['NEXT_PUBLIC_SITE_URL'],
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      const missingVars = error.issues.map((issue) => {
        const path = issue.path.join('.');
        return `${path}: ${issue.message}`;
      });
      throw new Error(
        `❌ Invalid environment variables:\n${missingVars.join('\n')}\n\nPlease set all required environment variables in your deployment platform (Vercel → Settings → Environment Variables).`
      );
    }
    throw error;
  }
})();

/**
 * Type-safe environment variable access
 */
export type Env = z.infer<typeof envSchema>;
