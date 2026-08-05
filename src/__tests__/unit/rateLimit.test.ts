import {
  checkRateLimit,
  resetRateLimit,
  getRateLimitStatus,
  cleanupExpiredEntries,
} from '@/lib/security/rateLimit';

describe('rateLimit', () => {
  beforeEach(() => {
    // Clear all entries before each test
    resetRateLimit('test-ip-1');
    resetRateLimit('test-ip-2');
    resetRateLimit('unknown-client');
  });

  describe('checkRateLimit', () => {
    it('should allow first N requests', () => {
      const identifier = 'test-ip-1';
      const maxRequests = 3;

      // Should allow the first 3 requests
      for (let i = 0; i < maxRequests; i++) {
        const result = checkRateLimit(identifier, maxRequests);
        expect(result.allowed).toBe(true);
        expect(result.retryAfterSeconds).toBeUndefined();
      }
    });

    it('should block the (N+1)th request', () => {
      const identifier = 'test-ip-1';
      const maxRequests = 3;

      // Fill up the quota
      for (let i = 0; i < maxRequests; i++) {
        checkRateLimit(identifier, maxRequests);
      }

      // The next request should be blocked
      const result = checkRateLimit(identifier, maxRequests);
      expect(result.allowed).toBe(false);
      expect(result.retryAfterSeconds).toBeDefined();
      expect(result.retryAfterSeconds).toBeGreaterThan(0);
    });

    it('should track different identifiers independently', () => {
      const id1 = 'test-ip-1';
      const id2 = 'test-ip-2';
      const maxRequests = 2;

      // First identifier uses up the quota
      checkRateLimit(id1, maxRequests);
      checkRateLimit(id1, maxRequests);

      // Second identifier should still be able to make requests
      const result1 = checkRateLimit(id2, maxRequests);
      expect(result1.allowed).toBe(true);

      const result2 = checkRateLimit(id2, maxRequests);
      expect(result2.allowed).toBe(true);

      // Third request from second identifier should be blocked
      const result3 = checkRateLimit(id2, maxRequests);
      expect(result3.allowed).toBe(false);
    });

    it('should return retryAfterSeconds when rate limit exceeded', () => {
      const identifier = 'test-ip-1';
      const maxRequests = 1;

      // Use up the quota
      checkRateLimit(identifier, maxRequests);

      // Try to exceed
      const result = checkRateLimit(identifier, maxRequests);
      expect(result.allowed).toBe(false);
      expect(result.retryAfterSeconds).toBeDefined();
      expect(result.retryAfterSeconds).toBeGreaterThan(0);
      // Should be close to the window duration
      expect(result.retryAfterSeconds).toBeLessThanOrEqual(10 * 60); // 10 minutes
    });

    it('should allow empty identifier (fallback)', () => {
      const result = checkRateLimit('', 5);
      expect(result.allowed).toBe(true);
    });

    it('should use default values when not specified', () => {
      const identifier = 'test-ip-1';

      // Make 5 requests (default max)
      for (let i = 0; i < 5; i++) {
        const result = checkRateLimit(identifier);
        expect(result.allowed).toBe(true);
      }

      // 6th should be blocked
      const result = checkRateLimit(identifier);
      expect(result.allowed).toBe(false);
    });
  });

  describe('getRateLimitStatus', () => {
    it('should return null for unknown identifier', () => {
      const status = getRateLimitStatus('unknown-ip');
      expect(status).toBeNull();
    });

    it('should return status for known identifier', () => {
      const identifier = 'test-ip-1';
      checkRateLimit(identifier);
      checkRateLimit(identifier);

      const status = getRateLimitStatus(identifier);
      expect(status).not.toBeNull();
      expect(status?.count).toBe(2);
      expect(status?.resetTime).toBeGreaterThan(Date.now());
    });
  });

  describe('resetRateLimit', () => {
    it('should remove identifier from store', () => {
      const identifier = 'test-ip-1';
      checkRateLimit(identifier);

      let status = getRateLimitStatus(identifier);
      expect(status).not.toBeNull();

      resetRateLimit(identifier);

      status = getRateLimitStatus(identifier);
      expect(status).toBeNull();
    });
  });

  describe('cleanupExpiredEntries', () => {
    it('should remove expired entries', (done) => {
      jest.useFakeTimers();
      const identifier = 'test-ip-1';
      const windowMs = 1000; // 1 second for testing

      checkRateLimit(identifier, 5, windowMs);

      // Should exist immediately
      let status = getRateLimitStatus(identifier);
      expect(status).not.toBeNull();

      // Fast-forward past the window
      jest.advanceTimersByTime(windowMs + 100);

      // Cleanup should remove it
      const removed = cleanupExpiredEntries();
      expect(removed).toBeGreaterThan(0);

      status = getRateLimitStatus(identifier);
      expect(status).toBeNull();

      jest.useRealTimers();
      done();
    });
  });

  describe('integration: booking scenario', () => {
    it('should allow up to 5 bookings per IP per 10 minutes', () => {
      const clientIp = '192.168.1.100';
      const maxBookingsPerWindow = 5;
      const windowMs = 10 * 60 * 1000;

      // Should allow 5 bookings
      for (let i = 0; i < maxBookingsPerWindow; i++) {
        const result = checkRateLimit(clientIp, maxBookingsPerWindow, windowMs);
        expect(result.allowed).toBe(true);
      }

      // 6th booking should be blocked
      const result = checkRateLimit(clientIp, maxBookingsPerWindow, windowMs);
      expect(result.allowed).toBe(false);
      expect(result.retryAfterSeconds).toBeDefined();
    });
  });
});
