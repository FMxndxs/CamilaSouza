/**
 * Simple in-memory rate limiter using a sliding window approach.
 * Good for single-instance apps (no Redis needed).
 * Tracks requests per identifier (IP address, phone, or email) and enforces
 * max requests within a time window.
 *
 * ponytail: in-memory Map — resets on redeploy and doesn't cross serverless
 * instances. Fine for a single-esthetician booking volume; upgrade to
 * Upstash/Redis if this ever runs multi-instance in production.
 */

interface RateLimitEntry {
  count: number;
  resetTime: number;
}

// In-memory store: identifier -> { count, resetTime }
const store = new Map<string, RateLimitEntry>();

const DEFAULT_MAX_REQUESTS = 5;
const DEFAULT_WINDOW_MS = 10 * 60 * 1000; // 10 minutes

/**
 * Check if a request from the given identifier should be allowed.
 * Returns { allowed: true } if within limits, or { allowed: false, retryAfterSeconds }
 * if rate limit exceeded.
 *
 * @param identifier - unique identifier (typically IP address)
 * @param maxRequests - max requests allowed per window (default: 5)
 * @param windowMs - time window in milliseconds (default: 10 minutes)
 */
export function checkRateLimit(
  identifier: string,
  maxRequests: number = DEFAULT_MAX_REQUESTS,
  windowMs: number = DEFAULT_WINDOW_MS
): { allowed: boolean; retryAfterSeconds?: number } {
  if (!identifier) {
    // If we can't identify the client, allow (fallback)
    return { allowed: true };
  }

  const now = Date.now();
  const entry = store.get(identifier);

  // If no entry or window has expired, create new entry
  if (!entry || now > entry.resetTime) {
    store.set(identifier, { count: 1, resetTime: now + windowMs });
    return { allowed: true };
  }

  // Window still active
  if (entry.count < maxRequests) {
    entry.count++;
    return { allowed: true };
  }

  // Rate limit exceeded
  const retryAfterSeconds = Math.ceil((entry.resetTime - now) / 1000);
  return { allowed: false, retryAfterSeconds };
}

/**
 * Reset rate limit for an identifier (useful for testing or manual resets)
 */
export function resetRateLimit(identifier: string): void {
  store.delete(identifier);
}

/**
 * Get current rate limit status for an identifier (for monitoring/debugging)
 */
export function getRateLimitStatus(
  identifier: string
): { count: number; resetTime: number } | null {
  return store.get(identifier) || null;
}

/**
 * Cleanup: remove expired entries periodically (call this from a cron job if needed)
 * For a simple booking app, entries auto-expire after the window, so this is optional.
 */
export function cleanupExpiredEntries(): number {
  const now = Date.now();
  let removed = 0;

  for (const [identifier, entry] of store.entries()) {
    if (now > entry.resetTime) {
      store.delete(identifier);
      removed++;
    }
  }

  return removed;
}
