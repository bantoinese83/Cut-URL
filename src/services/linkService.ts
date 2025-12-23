/**
 * Link Service - Business logic layer
 * Separates data access from business rules
 * Follows Single Responsibility Principle
 */

export interface LinkValidationResult {
  isValid: boolean;
  error?: string;
  normalizedUrl?: string;
}

export class LinkService {
  /**
   * Validates URL format and normalizes it
   */
  static validateUrl(url: string): LinkValidationResult {
    if (!url || url.trim() === '') {
      return {
        isValid: false,
        error: 'URL is required',
      };
    }

    const trimmedUrl = url.trim();

    try {
      const urlObj = new URL(trimmedUrl);

      if (!['http:', 'https:'].includes(urlObj.protocol)) {
        return {
          isValid: false,
          error: 'URL must start with http:// or https://',
        };
      }

      if (!urlObj.hostname || urlObj.hostname.length === 0) {
        return {
          isValid: false,
          error: 'Invalid URL format',
        };
      }

      const normalized =
        `${urlObj.protocol}//${urlObj.hostname.toLowerCase()}${urlObj.pathname}${urlObj.search}${urlObj.hash}`.replace(
          /\/$/,
          ''
        );

      return {
        isValid: true,
        normalizedUrl: normalized,
      };
    } catch {
      // Try adding https:// if protocol is missing
      if (!trimmedUrl.startsWith('http://') && !trimmedUrl.startsWith('https://')) {
        try {
          const urlWithProtocol = `https://${trimmedUrl}`;
          new URL(urlWithProtocol);
          return {
            isValid: true,
            normalizedUrl: urlWithProtocol,
          };
        } catch {
          return {
            isValid: false,
            error: 'Invalid URL format',
          };
        }
      }

      return {
        isValid: false,
        error: 'Invalid URL format',
      };
    }
  }

  /**
   * Scrapes title from URL
   */
  static async scrapeTitle(url: string): Promise<string> {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 3000);

      const res = await fetch(url, {
        signal: controller.signal,
        headers: {
          'User-Agent': 'Mozilla/5.0 (compatible; URLShortener/1.0)',
        },
      });

      clearTimeout(timeoutId);
      const html = await res.text();
      const titleMatch = html.match(/<title>(.*?)<\/title>/i);

      if (titleMatch && titleMatch[1]) {
        return titleMatch[1].trim().substring(0, 200);
      }

      return 'Untitled Link';
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      console.error('Title scrape failed:', errorMessage);
      return 'Untitled Link';
    }
  }

  /**
   * Generates short URL from origin and key
   */
  static generateShortUrl(shortKey: string, origin?: string): string {
    if (origin) {
      return `${origin}/r/${shortKey}`;
    }
    return typeof window !== 'undefined'
      ? `${window.location.origin}/r/${shortKey}`
      : `/r/${shortKey}`;
  }
}
