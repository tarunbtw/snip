import crypto from 'node:crypto';

// Base62 alphabet (62^7 = 3.52 trillion permutations)
const BASE62 = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';

export function generateShortCode(length = 7): string {
  const bytes = crypto.randomBytes(length);
  let result = '';
  for (let i = 0; i < length; i++) {
    result += BASE62[bytes[i] % 62];
  }
  return result;
}

export function generateId(length = 12): string {
  return generateShortCode(length);
}

export const RESERVED_SLUGS = new Set([
  'api',
  'dashboard',
  'login',
  'links',
  'assets',
  'auth',
  'health',
  'favicon.ico',
  'favicon.svg',
  'robots.txt',
  'sitemap.xml',
  'index.html',
]);

export function isReservedSlug(slug: string): boolean {
  return RESERVED_SLUGS.has(slug.toLowerCase());
}

export function isValidCustomCode(code: string): boolean {
  return /^[a-zA-Z0-9_-]{3,30}$/.test(code) && !isReservedSlug(code);
}

export function normalizeUrl(input: string): string {
  let trimmed = input.trim();
  if (!/^https?:\/\//i.test(trimmed)) {
    trimmed = `https://${trimmed}`;
  }
  return trimmed;
}

export function validateUrl(input: string): { valid: boolean; normalized?: string; error?: string } {
  try {
    const normalized = normalizeUrl(input);
    const parsed = new URL(normalized);

    // Only allow http and https protocols
    if (!['http:', 'https:'].includes(parsed.protocol)) {
      return { valid: false, error: 'Protocol must be http or https' };
    }

    const hostname = parsed.hostname.toLowerCase();

    // Prevent SSRF: block local and private IP addresses
    if (
      hostname === 'localhost' ||
      hostname === '127.0.0.1' ||
      hostname === '0.0.0.0' ||
      hostname === '::1' ||
      hostname.endsWith('.local') ||
      hostname.endsWith('.internal') ||
      /^10\./.test(hostname) ||
      /^192\.168\./.test(hostname) ||
      /^172\.(1[6-9]|2[0-9]|3[0-1])\./.test(hostname)
    ) {
      return { valid: false, error: 'Private or local hostnames are not permitted' };
    }

    return { valid: true, normalized };
  } catch {
    return { valid: false, error: 'Invalid URL format' };
  }
}

