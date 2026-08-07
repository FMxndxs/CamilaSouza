import 'server-only';

import { headers } from 'next/headers';

/**
 * Get client IP from request headers.
 * Handles proxied requests (Vercel, Cloudflare, etc.)
 */
export async function getClientIp(): Promise<string> {
  const headersList = await headers();

  const forwarded = headersList.get('x-forwarded-for');
  if (forwarded) {
    // x-forwarded-for can have multiple IPs, take the first one (client IP)
    return forwarded.split(',')[0].trim();
  }

  const realIp = headersList.get('x-real-ip');
  if (realIp) {
    return realIp;
  }

  const cfConnectingIp = headersList.get('cf-connecting-ip');
  if (cfConnectingIp) {
    return cfConnectingIp;
  }

  return 'unknown-client';
}
