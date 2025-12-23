'use client';

import { useMemo } from 'react';
import { validateAndNormalizeUrl } from '@/lib/urlValidation';

interface UseUrlValidationReturn {
  isValid: boolean;
  error: string | null;
  normalizedUrl: string | null;
}

/**
 * URL validation hook - validates and normalizes URLs
 * Reusable validation logic following DRY principle
 * Includes security checks (SSRF protection, length limits)
 */
export function useUrlValidation(url: string): UseUrlValidationReturn {
  return useMemo(() => {
    const validation = validateAndNormalizeUrl(url);

    return {
      isValid: validation.isValid,
      error: validation.error || null,
      normalizedUrl: validation.normalizedUrl || null,
    };
  }, [url]);
}
