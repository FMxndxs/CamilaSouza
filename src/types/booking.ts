/**
 * Booking types for Camila Souza esthetician booking system
 * Maps to bookings table schema in docs/database/migrations/101_camila_domain.sql
 */

export type BookingStatus = 'pending_confirmation' | 'confirmed' | 'cancelled' | 'no_show' | 'done';

/** Máximo de atendimentos por envio do carrinho — mesmo ponto que limita o rate-limit (5/10min). */
export const MAX_APPOINTMENTS_PER_BATCH = 5;

export interface HomeSpaPlan {
  street: string;
  number: string;
  neighborhood: string;
  city: string;
  notes?: string;
}

export interface Booking {
  id: string;
  service_id: string;
  service_name?: string;
  starts_at: string; // ISO datetime
  ends_at: string; // ISO datetime
  customer_name: string;
  customer_phone: string;
  customer_email?: string;
  notes?: string;
  location: 'clinic' | 'home_spa';
  address?: HomeSpaPlan | null;
  status: BookingStatus;
  hold_expires_at?: string;
  gcal_event_id?: string;
  manage_token?: string;
  user_id?: string | null;
  created_at?: string;
  updated_at?: string;
}

export interface Slot {
  slot_start: string; // ISO datetime
  slot_end: string; // ISO datetime
}

export interface CancellationPolicy {
  refundable_hours_before: number;
  reschedule_hours_before: number;
  max_reschedules: number;
}

export interface CreateBookingParams {
  service_id: string;
  starts_at: string; // ISO datetime
  customer_name: string;
  customer_phone: string;
  customer_email?: string;
  notes?: string;
  location: 'clinic' | 'home_spa';
  address?: HomeSpaPlan | null;
  user_id?: string; // vincula o booking a uma conta de cliente logada (opcional — guest não tem)
  turnstileToken?: string; // token do widget Cloudflare Turnstile (anti-spam)
}

export interface BookingResult {
  success: boolean;
  booking?: Booking;
  token?: string;
  error?: string;
  calendarMirrored?: boolean;
}

/**
 * Um atendimento dentro do carrinho de agendamento (I-B28) — os dados de
 * contato (nome/telefone/e-mail/notas) são compartilhados entre todos os
 * itens do lote, então não entram aqui.
 */
export interface AppointmentInput {
  service_id: string;
  starts_at: string; // ISO datetime
  location: 'clinic' | 'home_spa';
  address?: HomeSpaPlan | null;
}

export interface CreateBookingsParams {
  appointments: AppointmentInput[];
  customer_name: string;
  customer_phone: string;
  customer_email?: string;
  notes?: string;
  user_id?: string;
  turnstileToken?: string;
}

export interface BookingsResult {
  success: boolean;
  results: Array<{
    token: string;
    service_id: string;
    service_name?: string;
    starts_at: string;
    location: 'clinic' | 'home_spa';
  }>;
  errors: string[];
}

export interface CancelBookingResult {
  success: boolean;
  message?: string;
  error?: string;
}

export interface RescheduleBookingResult {
  success: boolean;
  booking?: Booking;
  error?: string;
}
