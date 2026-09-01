import { customAlphabet } from 'nanoid';

// Base62 alphabet (62^7 = 3.52 trillion permutations)
const BASE62_ALPHABET = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';
const generateNanoid = customAlphabet(BASE62_ALPHABET, 7);

export function generateShortCode(): string {
  return generateNanoid();
}

export function isValidCustomCode(code: string): boolean {
  return /^[a-zA-Z0-9_-]{3,30}$/.test(code);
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

