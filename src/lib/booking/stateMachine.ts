import type { BookingStatus, CancellationPolicy } from '@/types/booking';

/**
 * Booking state machine for Camila Souza
 * Ported from FMxndxs/TattooRepo with adaptations:
 * - pending_payment → pending_confirmation (no Pix/Mercado Pago)
 * - status values: pending_confirmation | confirmed | cancelled | no_show | done
 * - transitions: pending_confirmation → confirmed | cancelled; confirmed → done | no_show | cancelled
 */

export type StatusTransition = {
  [K in BookingStatus]: BookingStatus[];
};

/**
 * Define valid state transitions
 */
const VALID_TRANSITIONS: StatusTransition = {
  pending_confirmation: ['confirmed', 'cancelled'],
  confirmed: ['done', 'no_show', 'cancelled'],
  cancelled: [],
  no_show: [],
  done: [],
};

/**
 * Metadata about each status
 */
export interface StatusMeta {
  label: string;
  description: string;
  canCancel: boolean;
  canReschedule: boolean;
}

export const STATUS_META: Record<BookingStatus, StatusMeta> = {
  pending_confirmation: {
    label: 'Pendente de Confirmação',
    description: 'Aguardando confirmação de Camila',
    canCancel: true,
    canReschedule: true,
  },
  confirmed: {
    label: 'Confirmado',
    description: 'Agendamento confirmado',
    canCancel: true,
    canReschedule: true,
  },
  cancelled: {
    label: 'Cancelado',
    description: 'Agendamento foi cancelado',
    canCancel: false,
    canReschedule: false,
  },
  no_show: {
    label: 'Não Compareceu',
    description: 'Cliente não compareceu ao agendamento',
    canCancel: false,
    canReschedule: false,
  },
  done: {
    label: 'Concluído',
    description: 'Agendamento foi realizado',
    canCancel: false,
    canReschedule: false,
  },
};

/**
 * Check if a transition from one status to another is allowed
 */
export function canTransition(
  fromStatus: BookingStatus,
  toStatus: BookingStatus
): boolean {
  return VALID_TRANSITIONS[fromStatus].includes(toStatus);
}

/**
 * Calculate hours until a given time from now
 */
export function hoursUntil(dateStr: string): number {
  const targetDate = new Date(dateStr);
  const now = new Date();
  const diffMs = targetDate.getTime() - now.getTime();
  return diffMs / (1000 * 60 * 60);
}

/**
 * Check if a booking can be rescheduled based on time and policy
 */
export function canReschedule(
  startsAt: string,
  status: BookingStatus,
  policy: CancellationPolicy
): boolean {
  // Only confirmed or pending_confirmation can be rescheduled
  if (!STATUS_META[status].canReschedule) {
    return false;
  }

  // Must be at least policy.reschedule_hours_before hours away
  const hoursAway = hoursUntil(startsAt);
  return hoursAway >= policy.reschedule_hours_before;
}

/**
 * Check if a booking can be cancelled based on time and policy
 */
export function canCancel(
  startsAt: string,
  status: BookingStatus,
  policy?: CancellationPolicy
): boolean {
  // Only confirmed or pending_confirmation can be cancelled
  if (!STATUS_META[status].canCancel) {
    return false;
  }

  // If policy provided, check hours
  if (policy) {
    const hoursAway = hoursUntil(startsAt);
    return hoursAway >= policy.refundable_hours_before;
  }

  // Without policy, any cancellation is allowed during allowed statuses
  return true;
}

/**
 * Check if a booking is refundable based on time and policy
 * (for future use if we add refund logic)
 */
export function isRefundable(
  startsAt: string,
  policy: CancellationPolicy
): boolean {
  const hoursAway = hoursUntil(startsAt);
  return hoursAway >= policy.refundable_hours_before;
}
