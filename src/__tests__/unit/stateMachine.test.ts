import {
  canTransition,
  hoursUntil,
  canReschedule,
  canCancel,
  isRefundable,
  STATUS_META,
} from '@/lib/booking/stateMachine';
import type { CancellationPolicy } from '@/types/booking';

const mockPolicy: CancellationPolicy = {
  refundable_hours_before: 72,
  reschedule_hours_before: 48,
  max_reschedules: 1,
};

describe('stateMachine', () => {
  describe('canTransition', () => {
    it('allows pending_confirmation → confirmed', () => {
      expect(canTransition('pending_confirmation', 'confirmed')).toBe(true);
    });

    it('allows pending_confirmation → cancelled', () => {
      expect(canTransition('pending_confirmation', 'cancelled')).toBe(true);
    });

    it('allows confirmed → done', () => {
      expect(canTransition('confirmed', 'done')).toBe(true);
    });

    it('allows confirmed → no_show', () => {
      expect(canTransition('confirmed', 'no_show')).toBe(true);
    });

    it('allows confirmed → cancelled', () => {
      expect(canTransition('confirmed', 'cancelled')).toBe(true);
    });

    it('does not allow pending_confirmation → pending_confirmation', () => {
      expect(canTransition('pending_confirmation', 'pending_confirmation')).toBe(false);
    });

    it('does not allow cancelled → anything', () => {
      expect(canTransition('cancelled', 'confirmed')).toBe(false);
      expect(canTransition('cancelled', 'done')).toBe(false);
    });

    it('does not allow done → anything', () => {
      expect(canTransition('done', 'confirmed')).toBe(false);
    });

    it('does not allow no_show → anything', () => {
      expect(canTransition('no_show', 'confirmed')).toBe(false);
    });
  });

  describe('hoursUntil', () => {
    it('calculates hours correctly for future date', () => {
      const now = new Date();
      const future = new Date(now.getTime() + 5 * 60 * 60 * 1000); // 5 hours from now
      const hours = hoursUntil(future.toISOString());
      // Allow small timing variance (4.99 to 5.01 hours)
      expect(hours).toBeGreaterThan(4.9);
      expect(hours).toBeLessThan(5.1);
    });

    it('returns negative hours for past date', () => {
      const now = new Date();
      const past = new Date(now.getTime() - 2 * 60 * 60 * 1000); // 2 hours ago
      const hours = hoursUntil(past.toISOString());
      expect(hours).toBeLessThan(0);
    });

    it('returns ~0 for now', () => {
      const now = new Date().toISOString();
      const hours = hoursUntil(now);
      expect(Math.abs(hours)).toBeLessThan(0.1);
    });
  });

  describe('canReschedule', () => {
    it('allows rescheduling for confirmed booking > 48 hours away', () => {
      const future = new Date(Date.now() + 72 * 60 * 60 * 1000);
      expect(canReschedule(future.toISOString(), 'confirmed', mockPolicy)).toBe(true);
    });

    it('disallows rescheduling for confirmed booking < 48 hours away', () => {
      const future = new Date(Date.now() + 24 * 60 * 60 * 1000);
      expect(canReschedule(future.toISOString(), 'confirmed', mockPolicy)).toBe(false);
    });

    it('allows rescheduling for pending_confirmation > 48 hours away', () => {
      const future = new Date(Date.now() + 72 * 60 * 60 * 1000);
      expect(canReschedule(future.toISOString(), 'pending_confirmation', mockPolicy)).toBe(true);
    });

    it('disallows rescheduling for cancelled bookings', () => {
      const future = new Date(Date.now() + 72 * 60 * 60 * 1000);
      expect(canReschedule(future.toISOString(), 'cancelled', mockPolicy)).toBe(false);
    });

    it('disallows rescheduling for done bookings', () => {
      const future = new Date(Date.now() + 72 * 60 * 60 * 1000);
      expect(canReschedule(future.toISOString(), 'done', mockPolicy)).toBe(false);
    });

    it('disallows rescheduling for no_show bookings', () => {
      const future = new Date(Date.now() + 72 * 60 * 60 * 1000);
      expect(canReschedule(future.toISOString(), 'no_show', mockPolicy)).toBe(false);
    });
  });

  describe('canCancel', () => {
    it('allows cancellation for confirmed booking > 72 hours away', () => {
      const future = new Date(Date.now() + 96 * 60 * 60 * 1000);
      expect(canCancel(future.toISOString(), 'confirmed', mockPolicy)).toBe(true);
    });

    it('disallows cancellation for confirmed booking < 72 hours away', () => {
      const future = new Date(Date.now() + 24 * 60 * 60 * 1000);
      expect(canCancel(future.toISOString(), 'confirmed', mockPolicy)).toBe(false);
    });

    it('disallows cancellation for cancelled bookings', () => {
      const future = new Date(Date.now() + 96 * 60 * 60 * 1000);
      expect(canCancel(future.toISOString(), 'cancelled', mockPolicy)).toBe(false);
    });

    it('disallows cancellation for done bookings', () => {
      const future = new Date(Date.now() + 96 * 60 * 60 * 1000);
      expect(canCancel(future.toISOString(), 'done', mockPolicy)).toBe(false);
    });

    it('allows cancellation without policy during allowed statuses', () => {
      const future = new Date(Date.now() + 24 * 60 * 60 * 1000);
      expect(canCancel(future.toISOString(), 'confirmed')).toBe(true);
    });
  });

  describe('isRefundable', () => {
    it('returns true for bookings > 72 hours away', () => {
      const future = new Date(Date.now() + 96 * 60 * 60 * 1000);
      expect(isRefundable(future.toISOString(), mockPolicy)).toBe(true);
    });

    it('returns false for bookings < 72 hours away', () => {
      const future = new Date(Date.now() + 24 * 60 * 60 * 1000);
      expect(isRefundable(future.toISOString(), mockPolicy)).toBe(false);
    });
  });

  describe('STATUS_META', () => {
    it('includes all required statuses', () => {
      expect(STATUS_META.pending_confirmation).toBeDefined();
      expect(STATUS_META.confirmed).toBeDefined();
      expect(STATUS_META.cancelled).toBeDefined();
      expect(STATUS_META.no_show).toBeDefined();
      expect(STATUS_META.done).toBeDefined();
    });

    it('has correct canCancel for pending_confirmation', () => {
      expect(STATUS_META.pending_confirmation.canCancel).toBe(true);
    });

    it('has correct canCancel for cancelled', () => {
      expect(STATUS_META.cancelled.canCancel).toBe(false);
    });

    it('has correct canReschedule for confirmed', () => {
      expect(STATUS_META.confirmed.canReschedule).toBe(true);
    });

    it('has correct canReschedule for done', () => {
      expect(STATUS_META.done.canReschedule).toBe(false);
    });
  });
});
