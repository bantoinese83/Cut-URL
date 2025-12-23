/**
 * URL validation and security utilities
 */

// Maximum URL length per RFC 7230
export const MAX_URL_LENGTH = 2048;

// Blocked hostnames for SSRF protection
const BLOCKED_HOSTNAMES = [
  'localhost',
  '127.0.0.1',
  '0.0.0.0',
  '::1',
  '169.254.169.254', // AWS/GCP metadata
  'metadata.google.internal', // GCP metadata
  'metadata.azure.com', // Azure metadata
  '169.254.169.254', // General cloud metadata
];

// Private network IP ranges
const PRIVATE_IP_PATTERNS = [
  /^10\./, // 10.0.0.0/8
  /^172\.(1[6-9]|2[0-9]|3[01])\./, // 172.16.0.0/12
  /^192\.168\./, // 192.168.0.0/16
  /^127\./, // 127.0.0.0/8 (localhost)
  /^::1$/, // IPv6 localhost
  /^fc00:/, // IPv6 private
  /^fe80:/, // IPv6 link-local
];

export interface UrlValidationResult {
  isValid: boolean;
  error?: string;
  normalizedUrl?: string;
}

/**
 * Validates and normalizes a URL with security checks
 */
export function validateAndNormalizeUrl(url: string): UrlValidationResult {
  // Check length
  if (url.length > MAX_URL_LENGTH) {
    return {
      isValid: false,
      error: `URL is too long. Maximum length is ${MAX_URL_LENGTH} characters.`,
    };
  }

  if (!url || url.trim() === '') {
    return {
      isValid: false,
      error: 'Please enter a web address',
    };
  }

  const trimmedUrl = url.trim();

  // Try to parse URL
  let urlObj: URL;
  try {
    urlObj = new URL(trimmedUrl);
  } catch {
    // Try adding https:// if protocol is missing
    if (!trimmedUrl.startsWith('http://') && !trimmedUrl.startsWith('https://')) {
      try {
        urlObj = new URL(`https://${trimmedUrl}`);
      } catch {
        return {
          isValid: false,
          error: 'Please enter a valid web address (e.g., https://example.com)',
        };
      }
    } else {
      return {
        isValid: false,
        error: 'Please enter a valid web address (e.g., https://example.com)',
      };
    }
  }

  // Validate protocol
  if (!['http:', 'https:'].includes(urlObj.protocol)) {
    return {
      isValid: false,
      error: 'Web address must start with http:// or https://',
    };
  }

  // Validate hostname exists
  if (!urlObj.hostname || urlObj.hostname.length === 0) {
    return {
      isValid: false,
      error: 'Please enter a valid web address',
    };
  }

  // SSRF Protection: Check for blocked hostnames
  const hostnameLower = urlObj.hostname.toLowerCase();
  if (BLOCKED_HOSTNAMES.includes(hostnameLower)) {
    return {
      isValid: false,
      error: 'This URL is not allowed for security reasons',
    };
  }

  // SSRF Protection: Check for private IP addresses
  for (const pattern of PRIVATE_IP_PATTERNS) {
    if (pattern.test(hostnameLower)) {
      return {
        isValid: false,
        error: 'This URL is not allowed for security reasons',
      };
    }
  }

  // Additional check: Block IP addresses that resolve to private networks
  // This catches cases where hostname is an IP address
  const ipv4Pattern = /^(\d{1,3}\.){3}\d{1,3}$/;
  if (ipv4Pattern.test(hostnameLower)) {
    const parts = hostnameLower.split('.').map(Number);
    // Check for private IP ranges
    if (
      parts[0] !== undefined &&
      (parts[0] === 10 ||
        (parts[0] === 172 && parts[1] !== undefined && parts[1] >= 16 && parts[1] <= 31) ||
        (parts[0] === 192 && parts[1] !== undefined && parts[1] === 168) ||
        parts[0] === 127)
    ) {
      return {
        isValid: false,
        error: 'This URL is not allowed for security reasons',
      };
    }
  }

  // Normalize URL (remove trailing slash, lowercase hostname)
  const normalized =
    `${urlObj.protocol}//${urlObj.hostname.toLowerCase()}${urlObj.pathname}${urlObj.search}${urlObj.hash}`.replace(
      /\/$/,
      ''
    );

  return {
    isValid: true,
    normalizedUrl: normalized,
  };
}
