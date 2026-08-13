'use server';

import { ZodError } from 'zod';
import { createClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';
import {
  createBooking,
  cancelBookingByToken,
  rescheduleBookingByToken,  
} from '@/lib/booking/service';
import { bookingDataSchema } from '@/lib/validations/booking';
import { checkRateLimit } from '@/lib/security/rateLimit';
import { getClientIp } from '@/lib/security/clientIp';  
import { verifyTurnstileToken } from '@/lib/security/turnstile';
import { getGoogleBusyIntervals } from '@/lib/calendar/google';
import { intervalsOverlap } from '@/lib/utils/interval';
import {
  MAX_APPOINTMENTS_PER_BATCH,
  type BookingResult,
  type CancelBookingResult,
  type RescheduleBookingResult,
  type CreateBookingParams,
  type CreateBookingsParams,
  type BookingsResult,
  type Slot,
} from '@/types/booking';
  
/**
 * Server Action: List available slots for a service, respecting both the
 * database (bookings/availability_rules/time_off) and any event Camila
 * created directly in Google Calendar (outside the app) — e.g. a personal
 * appointment blocked manually instead of via /admin/disponibilidade.
 */
export async function getAvailableSlotsAction(
  serviceId: string,
  from: string,
  to: string
): Promise<Slot[]> {
  const client = await createClient();
  if (!client) {
    return [];
  }

  // @ts-expect-error Supabase types not fully available
  const rpcResult = client.rpc('get_available_slots', {
    p_service_id: serviceId,
    p_from: from,
    p_to: to,
  });
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data, error } = await (rpcResult as any);

  if (error || !data) {
    console.warn('Error fetching slots:', error);
    return [];
  }

  const slots = data as Slot[];

  // Google Calendar is best-effort: if not configured or unreachable, fall
  // back to database-only slots instead of breaking the booking flow.
  let busy: { start: string; end: string }[] = [];
  try {
    busy = await getGoogleBusyIntervals(from, to);
  } catch (err) {
    console.warn('Google Calendar freebusy unavailable, skipping:', err);
    return slots;
  }

  return slots.filter((slot) => {
    const slotStart = new Date(slot.slot_start).getTime();
    const slotEnd = new Date(slot.slot_end).getTime();
    return !busy.some((b) =>
      intervalsOverlap(slotStart, slotEnd, new Date(b.start).getTime(), new Date(b.end).getTime())
    );
  });
}

/**
 * Server Action: Create a new booking
 * Validates input, checks rate limit, checks Supabase availability, then delegates to booking service
 */
export async function createBookingAction(
  params: CreateBookingParams
): Promise<BookingResult> {
  try {
    const clientIp = await getClientIp();

    const turnstileOk = await verifyTurnstileToken(params.turnstileToken, clientIp);
    if (!turnstileOk) {
      return {
        success: false,
        error: 'Não foi possível confirmar que você não é um robô. Recarregue a página e tente de novo.',
      };
    }

    // Rate limiting: max 5 bookings per 10 minutes, checado por IP e também por
    // telefone/e-mail — sem isso, variar de IP bastava para contornar o limite.
    const identifiers = [clientIp];
    if (params.customer_phone) {
      identifiers.push(`phone:${params.customer_phone.replace(/\D/g, '')}`);
    }
    if (params.customer_email) {
      identifiers.push(`email:${params.customer_email.trim().toLowerCase()}`);
    }

    for (const identifier of identifiers) {
      const rateLimitCheck = checkRateLimit(identifier, 5, 10 * 60 * 1000);
      if (!rateLimitCheck.allowed) {
        const retryAfter = rateLimitCheck.retryAfterSeconds || 600;
        return {
          success: false,
          error: `Muitas tentativas de agendamento. Tente novamente em ${retryAfter} segundos ou fale direto pelo WhatsApp.`,
        };
      }
    }

    // Check if Supabase is configured
    if (!process.env.NEXT_PUBLIC_SUPABASE_URL) {
      return {
        success: false,
        error: 'Agendamento online temporariamente indisponível — fale direto pelo WhatsApp.',
      };
    }

    // Create Supabase client — service role, porque quem agenda não tem
    // sessão (RLS não teria como reconhecer um visitante anônimo).
    const client = createAdminClient();
    if (!client) {
      return {
        success: false,
        error: 'Agendamento online temporariamente indisponível — fale direto pelo WhatsApp.',
      };
    }

    // Validate input
    const validated = bookingDataSchema.parse(params);

    // Create booking
    const result = await createBooking(client, validated);

    return result;
  } catch (error) {
    console.error(
      'Error in createBookingAction:',
      error instanceof Error ? error.message : String(error)
    );

    if (error instanceof ZodError) {
      return {
        success: false,
        error: 'Dados inválidos. Por favor, verifique o formulário.',
      };
    }

    return {
      success: false,
      error: 'Erro ao criar agendamento. Tente novamente ou fale pelo WhatsApp.',
    };
  }
}

/**
 * Server Action: Create multiple bookings from a single wizard submission
 * (I-B28 — carrinho de atendimentos). Turnstile e rate-limit são checados
 * UMA vez para o lote inteiro, não por item: o token do Turnstile é de uso
 * único e chamar createBookingAction N vezes esbarraria nele e no próprio
 * rate-limit. Sucesso parcial é possível — um horário pode ter sido tomado
 * entre a checagem de slots no cliente e o envio.
 */
export async function createBookingsAction(
  params: CreateBookingsParams
): Promise<BookingsResult> {
  try {
    if (params.appointments.length === 0) {
      return {
        success: false,
        results: [],
        errors: ['Adicione ao menos um atendimento antes de confirmar.'],
      };
    }

    if (params.appointments.length > MAX_APPOINTMENTS_PER_BATCH) {
      return {
        success: false,
        results: [],
        errors: [`Envie no máximo ${MAX_APPOINTMENTS_PER_BATCH} atendimentos por vez. Fale pelo WhatsApp para agendar mais.`],
      };
    }

    const clientIp = await getClientIp();

    const turnstileOk = await verifyTurnstileToken(params.turnstileToken, clientIp);
    if (!turnstileOk) {
      return {
        success: false,
        results: [],
        errors: ['Não foi possível confirmar que você não é um robô. Recarregue a página e tente de novo.'],
      };
    }

    // Mesma regra do createBookingAction: 5 tentativas/10min por IP e também
    // por telefone/e-mail — checada uma vez para o lote, não por item.
    const identifiers = [clientIp];
    if (params.customer_phone) {
      identifiers.push(`phone:${params.customer_phone.replace(/\D/g, '')}`);
    }
    if (params.customer_email) {
      identifiers.push(`email:${params.customer_email.trim().toLowerCase()}`);
    }

    for (const identifier of identifiers) {
      const rateLimitCheck = checkRateLimit(identifier, 5, 10 * 60 * 1000);
      if (!rateLimitCheck.allowed) {
        const retryAfter = rateLimitCheck.retryAfterSeconds || 600;
        return {
          success: false,
          results: [],
          errors: [`Muitas tentativas de agendamento. Tente novamente em ${retryAfter} segundos ou fale direto pelo WhatsApp.`],
        };
      }
    }

    if (!process.env.NEXT_PUBLIC_SUPABASE_URL) {
      return {
        success: false,
        results: [],
        errors: ['Agendamento online temporariamente indisponível — fale direto pelo WhatsApp.'],
      };
    }

    const client = createAdminClient();
    if (!client) {
      return {
        success: false,
        results: [],
        errors: ['Agendamento online temporariamente indisponível — fale direto pelo WhatsApp.'],
      };
    }

    const results: BookingsResult['results'] = [];
    const errors: string[] = [];

    for (const appointment of params.appointments) {
      try {
        const validated = bookingDataSchema.parse({
          service_id: appointment.service_id,
          location: appointment.location,
          address: appointment.address ?? null,
          starts_at: appointment.starts_at,
          customer_name: params.customer_name,
          customer_phone: params.customer_phone,
          customer_email: params.customer_email,
          notes: params.notes,
          user_id: params.user_id,
        });

        const result = await createBooking(client, validated);

        if (result.success && result.token) {
          results.push({
            token: result.token,
            service_id: appointment.service_id,
            service_name: result.booking?.service_name,
            starts_at: appointment.starts_at,
            location: appointment.location,
          });
        } else {
          errors.push(result.error || 'Não foi possível criar um dos agendamentos.');
        }
      } catch (itemError) {
        console.error(
          'createBookingsAction: erro ao criar um item do lote',
          itemError instanceof Error ? itemError.message : String(itemError)
        );
        errors.push(
          itemError instanceof ZodError
            ? 'Dados inválidos em um dos atendimentos.'
            : 'Erro ao criar um dos agendamentos.'
        );
      }
    }

    return { success: results.length > 0, results, errors };
  } catch (error) {
    console.error(
      'Error in createBookingsAction:',
      error instanceof Error ? error.message : String(error)
    );
    return {
      success: false,
      results: [],
      errors: ['Erro ao criar agendamentos. Tente novamente ou fale pelo WhatsApp.'],
    };
  }
}

/**
 * Server Action: Cancel a booking by manage token
 */
export async function cancelBookingAction(
  token: string
): Promise<CancelBookingResult> {
  try {
    // Check if Supabase is configured
    if (!process.env.NEXT_PUBLIC_SUPABASE_URL) {
      return {
        success: false,
        error: 'Operação temporariamente indisponível — fale direto pelo WhatsApp.',
      };
    }

    // Create Supabase client — service role (mesma razão do createBookingAction)
    const client = createAdminClient();
    if (!client) {
      return {
        success: false,
        error: 'Operação temporariamente indisponível — fale direto pelo WhatsApp.',
      };
    }

    // Validate token format (UUID)
    if (!token.match(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i)) {
      return {
        success: false,
        error: 'Token inválido',
      };
    }

    // Cancel booking
    const result = await cancelBookingByToken(client, token);

    return result;
  } catch (error) {
    console.error(
      'Error in cancelBookingAction:',
      error instanceof Error ? error.message : String(error)
    );
    return {
      success: false,
      error: 'Erro ao cancelar agendamento',
    };
  }
}

/**
 * Server Action: Reschedule a booking by manage token
 */
export async function rescheduleBookingAction(
  token: string,
  newStartsAt: string
): Promise<RescheduleBookingResult> {
  try {
    // Check if Supabase is configured
    if (!process.env.NEXT_PUBLIC_SUPABASE_URL) {
      return {
        success: false,
        error: 'Operação temporariamente indisponível — fale direto pelo WhatsApp.',
      };
    }

    // Create Supabase client — service role (mesma razão do createBookingAction)
    const client = createAdminClient();
    if (!client) {
      return {
        success: false,
        error: 'Operação temporariamente indisponível — fale direto pelo WhatsApp.',
      };
    }

    // Validate token format (UUID)
    if (!token.match(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i)) {
      return {
        success: false,
        error: 'Token inválido',
      };
    }

    // Validate datetime format
    try {
      new Date(newStartsAt).toISOString();
    } catch {
      return {
        success: false,
        error: 'Data/hora inválida',
      };
    }

    // Reschedule booking
    const result = await rescheduleBookingByToken(client, token, newStartsAt);

    return result;
  } catch (error) {
    console.error(
      'Error in rescheduleBookingAction:',
      error instanceof Error ? error.message : String(error)
    );
    return {
      success: false,
      error: 'Erro ao remarcar agendamento',
    };
  }
}
