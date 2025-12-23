/**
 * Analytics data validation utilities
 * Ensures data quality and prevents storage bloat
 */

// Maximum lengths for analytics fields
const MAX_USER_AGENT_LENGTH = 500;
const MAX_COUNTRY_LENGTH = 2; // ISO 3166-1 alpha-2
const MAX_CITY_LENGTH = 100;
const MAX_IP_LENGTH = 45; // IPv6 max length

// Valid country code pattern (ISO 3166-1 alpha-2)
const COUNTRY_CODE_PATTERN = /^[A-Z]{2}$/;

// IPv4 pattern
const IPV4_PATTERN = /^(\d{1,3}\.){3}\d{1,3}$/;

// IPv6 pattern (simplified - covers most cases)
const IPV6_PATTERN = /^([0-9a-fA-F]{0,4}:){2,7}[0-9a-fA-F]{0,4}$/;

/**
 * Validates and sanitizes IP address
 */
export function validateIpAddress(ip: string): string {
  if (!ip || ip === 'unknown' || ip === '0.0.0.0') {
    return '0.0.0.0';
  }

  // Extract first IP from comma-separated list (x-forwarded-for)
  const firstIp = ip.split(',')[0]?.trim() || ip.trim();

  // Validate length
  if (firstIp.length > MAX_IP_LENGTH) {
    return '0.0.0.0';
  }

  // Validate format (IPv4 or IPv6)
  if (IPV4_PATTERN.test(firstIp) || IPV6_PATTERN.test(firstIp)) {
    return firstIp;
  }

  // If invalid format, return default
  return '0.0.0.0';
}

/**
 * Validates and sanitizes country code
 */
export function validateCountryCode(country: string): string {
  if (!country || country === 'Unknown') {
    return 'Unknown';
  }

  const upperCountry = country.toUpperCase().trim();

  // Validate length and pattern
  if (upperCountry.length === MAX_COUNTRY_LENGTH && COUNTRY_CODE_PATTERN.test(upperCountry)) {
    return upperCountry;
  }

  return 'Unknown';
}

/**
 * Validates and sanitizes city name
 */
export function validateCity(city: string): string {
  if (!city || city === 'Unknown') {
    return 'Unknown';
  }

  const trimmed = city.trim();

  // Validate length
  if (trimmed.length > MAX_CITY_LENGTH) {
    return trimmed.substring(0, MAX_CITY_LENGTH);
  }

  // Basic sanitization - remove any control characters
  return trimmed.replace(/[\x00-\x1F\x7F]/g, '') || 'Unknown';
}

/**
 * Validates and sanitizes user agent
 */
export function validateUserAgent(ua: string): string {
  if (!ua || ua === 'Unknown') {
    return 'Unknown';
  }

  const trimmed = ua.trim();

  // Validate length
  if (trimmed.length > MAX_USER_AGENT_LENGTH) {
    return trimmed.substring(0, MAX_USER_AGENT_LENGTH);
  }

  // Basic sanitization - remove any control characters
  return trimmed.replace(/[\x00-\x1F\x7F]/g, '') || 'Unknown';
}

