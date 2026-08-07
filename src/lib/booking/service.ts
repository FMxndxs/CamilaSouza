/* eslint-disable @typescript-eslint/no-explicit-any */
import 'server-only';

import type { SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '@/types/database';
import {
  createCalendarEvent,
  updateCalendarEvent,
  deleteCalendarEvent,
} from '@/lib/calendar/google';
import { canCancel, canReschedule } from '@/lib/booking/stateMachine';
import type {
  BookingResult,
  CancelBookingResult,
  RescheduleBookingResult,
  CreateBookingParams,
  BookingStatus,
} from '@/types/booking';

// Type for Booking data from DB
type BookingRecord = {
  id: string;
  service_id: string;
  starts_at: string;
  customer_name: string;
  customer_phone: string;
  customer_email?: string;
  notes?: string;
  location: 'clinic' | 'home_spa';
  status: string;
  manage_token: string;
  gcal_event_id?: string;
  ends_at: string;
};

type ServiceRecord = {
  name: string;
  duration_min: number;
};

type SupabaseClientType = SupabaseClient<Database>;

/**
 * Get cancellation policy from settings
 */
async function getCancellationPolicy(client: SupabaseClientType) {
  const { data, error } = await (client
    .from('settings')
    .select('value')
    .eq('key', 'cancellation_policy')
    .single() as any);

  if (error || !data) {
    return {
      refundable_hours_before: 72,
      reschedule_hours_before: 48,
      max_reschedules: 1,
    };
  }

  return data.value as {
    refundable_hours_before: number;
    reschedule_hours_before: number;
    max_reschedules: number;
  };
}

/**
 * Create a new booking with a 30-minute hold
 * Attempts to mirror to Google Calendar as tentative
 * On double-booking (EXCLUDE constraint), returns friendly error
 * On Google Calendar error, still succeeds with calendarMirrored flag
 */
export async function createBooking(
  client: SupabaseClientType,
  params: CreateBookingParams
): Promise<BookingResult> {
  try {
    // Get service details
    const { data: service, error: serviceError } = await (client
      .from('services')
      .select('duration_min, name')
      .eq('id', params.service_id)
      .single() as any);

    if (serviceError || !service) {
      return {
        success: false,
        error: 'Serviço não encontrado',
      };
    }

    const svc = service as ServiceRecord;

    // Calculate end time
    const startDate = new Date(params.starts_at);
    const endDate = new Date(startDate.getTime() + svc.duration_min * 60 * 1000);
    const endsAt = endDate.toISOString();

    // Calculate hold expiry (30 minutes from now)
    const holdExpiresAt = new Date(Date.now() + 30 * 60 * 1000).toISOString();

    // Expire stale holds first: the anti-double-booking EXCLUDE constraint
    // can't check hold_expires_at itself (index predicates must be IMMUTABLE,
    // now() isn't), so a hold past its expiry still blocks new bookings for
    // the same slot until it's flipped to 'cancelled' here.
    await (client
      .from('bookings')
      // @ts-expect-error Object type mismatch
      .update({ status: 'cancelled' })
      .eq('status', 'pending_confirmation')
      .lte('hold_expires_at', new Date().toISOString()) as any);

    // Insert booking
    const { data: booking, error: bookingError } = await ((client
      .from('bookings')
      .insert({
        service_id: params.service_id,
        starts_at: params.starts_at,
        ends_at: endsAt,
        customer_name: params.customer_name,
        customer_phone: params.customer_phone,
        customer_email: params.customer_email,
        notes: params.notes,
        location: params.location,
        address: params.address || null,
        user_id: params.user_id || null,
        status: 'pending_confirmation',
        hold_expires_at: holdExpiresAt,
      } as any)
      .select()
      .single()) as any);

    // Handle double-booking error (EXCLUDE constraint violation)
    if (bookingError) {
      const error = bookingError as { code?: string; message?: string };
      if (error.code === '23P01') {
        return {
          success: false,
          error: 'Este horário acabou de ser reservado. Escolha outro.',
        };
      }
      // Loga só code/message — nunca o objeto de erro cru: o Postgres pode
      // incluir os valores da linha (nome/telefone/e-mail) em `details`/`hint`.
      console.error('createBooking: erro ao inserir booking', { code: error.code, message: error.message });
      return {
        success: false,
        error: 'Não foi possível criar o agendamento. Tente novamente ou fale pelo WhatsApp.',
      };
    }

    if (!booking) {
      return {
        success: false,
        error: 'Falha ao criar agendamento',
      };
    }

    const bkg = booking as BookingRecord;

    // Try to mirror to Google Calendar (tentative status)
    let calendarMirrored = false;
    try {
      const eventId = await createCalendarEvent({
        title: `${params.customer_name} — ${svc.name}`,
        description: `Serviço: ${svc.name}\nLocal: ${params.location === 'clinic' ? 'Clínica' : 'Home Spa'}\nNota: ${params.notes || 'N/A'}`,
        startTime: params.starts_at,
        endTime: endsAt,
        status: 'tentative',
      });

      // Store event ID in booking
      await (client
        .from('bookings')
        // @ts-expect-error Object type mismatch
        .update({ gcal_event_id: eventId })
        .eq('id', bkg.id) as any);

      calendarMirrored = true;
    } catch (calendarError) {
      // Log warning but don't fail the booking creation
      console.warn(
        'Failed to mirror booking to Google Calendar:',
        calendarError instanceof Error ? calendarError.message : String(calendarError)
      );
    }

    return {
      success: true,
      booking: {
        id: bkg.id,
        service_id: bkg.service_id,
        starts_at: bkg.starts_at,
        ends_at: bkg.ends_at,
        customer_name: bkg.customer_name,
        customer_phone: bkg.customer_phone,
        customer_email: bkg.customer_email,
        notes: bkg.notes,
        location: bkg.location,
        status: bkg.status as BookingStatus,
        manage_token: bkg.manage_token,
        service_name: svc.name,
      },
      token: bkg.manage_token,
      calendarMirrored,
    };
  } catch (error) {
    console.error(
      'Unexpected error creating booking:',
      error instanceof Error ? error.message : String(error)
    );
    return {
      success: false,
      error: 'Erro inesperado ao criar agendamento',
    };
  }
}

/**
 * Cancel a booking by manage token
 * Respects cancellation policy
 * Deletes from Google Calendar if mirrored
 */
export async function cancelBookingByToken(
  client: SupabaseClientType,
  token: string
): Promise<CancelBookingResult> {
  try {
    // Get booking
    const { data: booking, error: bookingError } = await (client
      .from('bookings')
      .select('*')
      .eq('manage_token', token)
      .single() as any);

    if (bookingError || !booking) {
      return {
        success: false,
        error: 'Agendamento não encontrado',
      };
    }

    const bkg = booking as BookingRecord;

    // Get cancellation policy
    const policy = await getCancellationPolicy(client);

    // Check if cancellation is allowed
    if (!canCancel(bkg.starts_at, bkg.status as BookingStatus, policy)) {
      return {
        success: false,
        error: `Cancelamento não permitido. O agendamento é em menos de ${policy.refundable_hours_before} horas.`,
      };
    }

    // Try to delete from Google Calendar
    if (bkg.gcal_event_id) {
      try {
        await deleteCalendarEvent(bkg.gcal_event_id);
      } catch (calendarError) {
        console.warn(
          'Failed to delete event from Google Calendar:',
          calendarError instanceof Error ? calendarError.message : String(calendarError)
        );
      }
    }

    // Update booking status
    const { error: updateError } = await (client
      .from('bookings')
      // @ts-expect-error Object type mismatch
      .update({ status: 'cancelled', updated_at: new Date().toISOString() })
      .eq('id', bkg.id) as any);

    if (updateError) {
      const err = updateError as { code?: string; message?: string };
      console.error('cancelBookingByToken: erro ao atualizar booking', { code: err.code, message: err.message });
      return {
        success: false,
        error: 'Não foi possível cancelar o agendamento. Fale pelo WhatsApp.',
      };
    }

    return {
      success: true,
      message: 'Agendamento cancelado com sucesso',
    };
  } catch (error) {
    console.error(
      'Unexpected error cancelling booking:',
      error instanceof Error ? error.message : String(error)
    );
    return {
      success: false,
      error: 'Erro inesperado ao cancelar agendamento',
    };
  }
}

/**
 * Reschedule a booking to a new time by manage token
 * Respects cancellation policy
 * Updates Google Calendar mirror
 */
export async function rescheduleBookingByToken(
  client: SupabaseClientType,
  token: string,
  newStartsAt: string
): Promise<RescheduleBookingResult> {
  try {
    // Get booking
    const { data: booking, error: bookingError } = await (client
      .from('bookings')
      .select('*')
      .eq('manage_token', token)
      .single() as any);

    if (bookingError || !booking) {
      return {
        success: false,
        error: 'Agendamento não encontrado',
      };
    }

    const bkg = booking as BookingRecord;

    // Get service info
    const { data: service } = await (client
      .from('services')
      .select('duration_min, name')
      .eq('id', bkg.service_id)
      .single() as any);

    if (!service) {
      return {
        success: false,
        error: 'Serviço não encontrado',
      };
    }

    const svc = service as ServiceRecord;

    // Get cancellation policy
    const policy = await getCancellationPolicy(client);

    // Check if rescheduling is allowed
    if (!canReschedule(bkg.starts_at, bkg.status as BookingStatus, policy)) {
      return {
        success: false,
        error: 'Remarcação não permitida. O agendamento é em menos de 48 horas.',
      };
    }

    // Calculate new end time
    const newStartDate = new Date(newStartsAt);
    const newEndDate = new Date(newStartDate.getTime() + svc.duration_min * 60 * 1000);
    const newEndsAt = newEndDate.toISOString();

    // Try to update in database (will validate no overlap via EXCLUDE constraint)
    const { data: updatedBooking, error: updateError } = await (client
      .from('bookings')
      // @ts-expect-error Object type mismatch
      .update({
        starts_at: newStartsAt,
        ends_at: newEndsAt,
        updated_at: new Date().toISOString(),
      })
      .eq('id', bkg.id)
      .select()
      .single() as any);

    if (updateError) {
      const error = updateError as { code?: string; message?: string };
      if (error.code === '23P01') {
        return {
          success: false,
          error: 'Novo horário não está disponível. Escolha outro.',
        };
      }
      console.error('rescheduleBookingByToken: erro ao atualizar booking', { code: error.code, message: error.message });
      return {
        success: false,
        error: 'Não foi possível remarcar o agendamento. Fale pelo WhatsApp.',
      };
    }

    if (!updatedBooking) {
      return {
        success: false,
        error: 'Falha ao atualizar agendamento',
      };
    }

    const updated = updatedBooking as BookingRecord;

    // Try to update Google Calendar
    if (bkg.gcal_event_id) {
      try {
        await updateCalendarEvent({
          eventId: bkg.gcal_event_id,
          title: `${bkg.customer_name} — ${svc.name}`,
          description: `Serviço: ${svc.name}\nLocal: ${bkg.location === 'clinic' ? 'Clínica' : 'Home Spa'}`,
          startTime: newStartsAt,
          endTime: newEndsAt,
          status: bkg.status === 'confirmed' ? 'confirmed' : 'tentative',
        });
      } catch (calendarError) {
        console.warn(
          'Failed to update Google Calendar event:',
          calendarError instanceof Error ? calendarError.message : String(calendarError)
        );
      }
    }

    return {
      success: true,
      booking: {
        id: updated.id,
        service_id: updated.service_id,
        starts_at: updated.starts_at,
        ends_at: updated.ends_at,
        customer_name: updated.customer_name,
        customer_phone: updated.customer_phone,
        customer_email: updated.customer_email,
        notes: updated.notes,
        location: updated.location,
        status: updated.status as BookingStatus,
        manage_token: updated.manage_token,
      },
    };
  } catch (error) {
    console.error(
      'Unexpected error rescheduling booking:',
      error instanceof Error ? error.message : String(error)
    );
    return {
      success: false,
      error: 'Erro inesperado ao remarcar agendamento',
    };
  }
}
