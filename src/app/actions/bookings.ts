'use server';

import { headers } from 'next/headers';
import { createClient } from '@/lib/supabase/server';
import {
  createBooking,
  cancelBookingByToken,
  rescheduleBookingByToken,
} from '@/lib/booking/service';
import { bookingDataSchema } from '@/lib/validations/booking';
import { checkRateLimit } from '@/lib/security/rateLimit';
import type { BookingResult, CancelBookingResult, RescheduleBookingResult, CreateBookingParams } from '@/types/booking';

/**
 * Get client IP from request headers
 * Handles proxied requests (Vercel, Cloudflare, etc.)
 */
async function getClientIp(): Promise<string> {
  const headersList = await headers();

  // Try common headers in order of preference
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

  // Fallback to a generic identifier if we can't get the IP
  return 'unknown-client';
}

/**
 * Server Action: Create a new booking
 * Validates input, checks rate limit, checks Supabase availability, then delegates to booking service
 */
export async function createBookingAction(
  params: CreateBookingParams
): Promise<BookingResult> {
  try {
    // Rate limiting: max 5 bookings per IP per 10 minutes
    const clientIp = await getClientIp();
    const rateLimitCheck = checkRateLimit(clientIp, 5, 10 * 60 * 1000);

    if (!rateLimitCheck.allowed) {
      const retryAfter = rateLimitCheck.retryAfterSeconds || 600;
      return {
        success: false,
        error: `Muitas tentativas de agendamento. Tente novamente em ${retryAfter} segundos ou fale direto pelo WhatsApp.`,
      };
    }

    // Check if Supabase is configured
    if (!process.env.NEXT_PUBLIC_SUPABASE_URL) {
      return {
        success: false,
        error: 'Agendamento online temporariamente indisponível — fale direto pelo WhatsApp.',
      };
    }

    // Create Supabase client
    const client = await createClient();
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
    console.error('Error in createBookingAction:', error);

    if (error instanceof Error && error.message.includes('Zod')) {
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

    // Create Supabase client
    const client = await createClient();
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
    console.error('Error in cancelBookingAction:', error);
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

    // Create Supabase client
    const client = await createClient();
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
    console.error('Error in rescheduleBookingAction:', error);
    return {
      success: false,
      error: 'Erro ao remarcar agendamento',
    };
  }
}
