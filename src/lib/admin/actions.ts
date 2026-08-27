/* eslint-disable @typescript-eslint/no-explicit-any, @typescript-eslint/ban-ts-comment */
// @ts-nocheck
'use server'

import { requireAdminClient } from '@/lib/auth/requireAdmin'
import { deleteCalendarEvent, updateCalendarEvent } from '@/lib/calendar/google'
import { createBooking } from '@/lib/booking/service'

// ═══════════════════════════════════════════════════════════════
// SERVICES
// ═══════════════════════════════════════════════════════════════

export async function getServices() {
  try {
    const supabase = await requireAdminClient()
    if (!supabase) return { data: [], error: 'Supabase not configured' }

    const { data, error } = (await supabase
      .from('services')
      .select('*')
      .order('sort_order')) as any

    if (error) return { data: [], error: error.message }
    return { data: data || [], error: null }
  } catch (err) {
    return { data: [], error: err instanceof Error ? err.message : 'Unknown error' }
  }
}

export async function createService(service: any) {
  try {
    const supabase = await requireAdminClient()
    if (!supabase) return { data: null, error: 'Supabase not configured' }

    const { data, error } = await (supabase
      .from('services')
      .insert([service] as any)
      .select()
      .single()) as any

    if (error) return { data: null, error: error.message }
    return { data, error: null }
  } catch (err) {
    return { data: null, error: err instanceof Error ? err.message : 'Unknown error' }
  }
}

export async function updateService(id: string, updates: any) {
  try {
    const supabase = await requireAdminClient()
    if (!supabase) return { data: null, error: 'Supabase not configured' }

    const { data, error } = (await supabase
      .from('services')
      .update(updates)
      .eq('id', id)
      .select()
      .single()) as any

    if (error) return { data: null, error: error.message }
    return { data, error: null }
  } catch (err) {
    return { data: null, error: err instanceof Error ? err.message : 'Unknown error' }
  }
}

export async function deleteService(id: string) {
  try {
    const supabase = await requireAdminClient()
    if (!supabase) return { error: 'Supabase not configured' }

    const { error } = (await supabase.from('services').delete().eq('id', id)) as any
    if (error) return { error: error.message }
    return { error: null }
  } catch (err) {
    return { error: err instanceof Error ? err.message : 'Unknown error' }
  }
}

// ═══════════════════════════════════════════════════════════════
// AVAILABILITY RULES
// ═══════════════════════════════════════════════════════════════

export async function getAvailabilityRules() {
  try {
    const supabase = await requireAdminClient()
    if (!supabase) return { data: [], error: 'Supabase not configured' }

    const { data, error } = (await supabase
      .from('availability_rules')
      .select('*')
      .order('weekday')) as any

    if (error) return { data: [], error: error.message }
    return { data: data || [], error: null }
  } catch (err) {
    return { data: [], error: err instanceof Error ? err.message : 'Unknown error' }
  }
}

export async function createAvailabilityRule(rule: any) {
  try {
    const supabase = await requireAdminClient()
    if (!supabase) return { data: null, error: 'Supabase not configured' }

    const { data, error } = (await supabase
      .from('availability_rules')
      .insert([rule])
      .select()
      .single()) as any

    if (error) return { data: null, error: error.message }
    return { data, error: null }
  } catch (err) {
    return { data: null, error: err instanceof Error ? err.message : 'Unknown error' }
  }
}

export async function updateAvailabilityRule(id: string, updates: any) {
  try {
    const supabase = await requireAdminClient()
    if (!supabase) return { data: null, error: 'Supabase not configured' }

    const { data, error } = (await supabase
      .from('availability_rules')
      .update(updates)
      .eq('id', id)
      .select()
      .single()) as any

    if (error) return { data: null, error: error.message }
    return { data, error: null }
  } catch (err) {
    return { data: null, error: err instanceof Error ? err.message : 'Unknown error' }
  }
}

export async function deleteAvailabilityRule(id: string) {
  try {
    const supabase = await requireAdminClient()
    if (!supabase) return { error: 'Supabase not configured' }

    const { error } = (await supabase.from('availability_rules').delete().eq('id', id)) as any
    if (error) return { error: error.message }
    return { error: null }
  } catch (err) {
    return { error: err instanceof Error ? err.message : 'Unknown error' }
  }
}

// K-B2 — grade de horários de um dia da semana: `times` substitui por completo
// as linhas daquele weekday (uma linha por horário, ver K-B1). Delete+insert
// sequencial, sem RPC de transação — volume de escrita é baixo (admin único).
// ponytail: sem transação real; se o insert falhar após o delete, a tela
// recarrega do banco (getAvailabilityRules) e mostra o estado real, então não
// há dado inconsistente exibido — só o dia fica temporariamente sem grade.
export async function setWeekdaySlots(weekday: number, times: string[]) {
  try {
    const supabase = await requireAdminClient()
    if (!supabase) return { error: 'Supabase not configured' }

    const del = (await supabase.from('availability_rules').delete().eq('weekday', weekday)) as any
    if (del.error) return { error: del.error.message }

    if (times.length === 0) return { error: null }

    const rows = times.map((start_time) => ({
      weekday,
      start_time,
      end_time: addOneHour(start_time),
      is_active: true,
    }))
    const { error } = (await supabase.from('availability_rules').insert(rows)) as any
    if (error) return { error: error.message }
    return { error: null }
  } catch (err) {
    return { error: err instanceof Error ? err.message : 'Unknown error' }
  }
}

// K-B2.B1 — soma 1h sem passar de 23:59:59: `availability_rules` exige
// `end_time > start_time`, e um horário perto da meia-noite (ex.: 23:30)
// jamais pode gerar um `end_time` do dia seguinte (00:xx).
function addOneHour(time: string): string {
  const [h, m] = time.split(':').map(Number)
  if (h === 23) return '23:59:59'
  return `${String(h + 1).padStart(2, '0')}:${String(m).padStart(2, '0')}`
}

// ═══════════════════════════════════════════════════════════════
// TIME OFF
// ═══════════════════════════════════════════════════════════════

export async function getTimeOff() {
  try {
    const supabase = await requireAdminClient()
    if (!supabase) return { data: [], error: 'Supabase not configured' }

    const { data, error } = (await supabase
      .from('time_off')
      .select('*')
      .order('starts_at', { ascending: false })) as any

    if (error) return { data: [], error: error.message }
    return { data: data || [], error: null }
  } catch (err) {
    return { data: [], error: err instanceof Error ? err.message : 'Unknown error' }
  }
}

export async function createTimeOff(timeOff: any) {
  try {
    const supabase = await requireAdminClient()
    if (!supabase) return { data: null, error: 'Supabase not configured' }

    const { data, error } = (await supabase
      .from('time_off')
      .insert([timeOff])
      .select()
      .single()) as any

    if (error) return { data: null, error: error.message }
    return { data, error: null }
  } catch (err) {
    return { data: null, error: err instanceof Error ? err.message : 'Unknown error' }
  }
}

export async function deleteTimeOff(id: string) {
  try {
    const supabase = await requireAdminClient()
    if (!supabase) return { error: 'Supabase not configured' }

    const { error } = (await supabase.from('time_off').delete().eq('id', id)) as any
    if (error) return { error: error.message }
    return { error: null }
  } catch (err) {
    return { error: err instanceof Error ? err.message : 'Unknown error' }
  }
}

// ═══════════════════════════════════════════════════════════════
// BEFORE & AFTER
// ═══════════════════════════════════════════════════════════════

export async function getBeforeAfter() {
  try {
    const supabase = await requireAdminClient()
    if (!supabase) return { data: [], error: 'Supabase not configured' }

    const { data, error } = (await supabase
      .from('before_after')
      .select('*')
      .order('created_at', { ascending: false })) as any

    if (error) return { data: [], error: error.message }
    return { data: data || [], error: null }
  } catch (err) {
    return { data: [], error: err instanceof Error ? err.message : 'Unknown error' }
  }
}

export async function createBeforeAfter(item: any) {
  try {
    const supabase = await requireAdminClient()
    if (!supabase) return { data: null, error: 'Supabase not configured' }

    const { data, error } = (await supabase
      .from('before_after')
      .insert([item])
      .select()
      .single()) as any

    if (error) return { data: null, error: error.message }
    return { data, error: null }
  } catch (err) {
    return { data: null, error: err instanceof Error ? err.message : 'Unknown error' }
  }
}

export async function updateBeforeAfter(id: string, updates: any) {
  try {
    const supabase = await requireAdminClient()
    if (!supabase) return { data: null, error: 'Supabase not configured' }

    const { data, error } = (await supabase
      .from('before_after')
      .update(updates)
      .eq('id', id)
      .select()
      .single()) as any

    if (error) return { data: null, error: error.message }
    return { data, error: null }
  } catch (err) {
    return { data: null, error: err instanceof Error ? err.message : 'Unknown error' }
  }
}

export async function deleteBeforeAfter(id: string) {
  try {
    const supabase = await requireAdminClient()
    if (!supabase) return { error: 'Supabase not configured' }

    const { error } = (await supabase.from('before_after').delete().eq('id', id)) as any
    if (error) return { error: error.message }
    return { error: null }
  } catch (err) {
    return { error: err instanceof Error ? err.message : 'Unknown error' }
  }
}

// ═══════════════════════════════════════════════════════════════
// TESTIMONIALS
// ═══════════════════════════════════════════════════════════════

export async function getTestimonials() {
  try {
    const supabase = await requireAdminClient()
    if (!supabase) return { data: [], error: 'Supabase not configured' }

    const { data, error } = (await supabase
      .from('testimonials')
      .select('*')
      .order('sort_order', { ascending: true })) as any

    if (error) return { data: [], error: error.message }
    return { data: data || [], error: null }
  } catch (err) {
    return { data: [], error: err instanceof Error ? err.message : 'Unknown error' }
  }
}

export async function createTestimonial(testimonial: any) {
  try {
    const supabase = await requireAdminClient()
    if (!supabase) return { data: null, error: 'Supabase not configured' }

    const { data, error } = (await supabase
      .from('testimonials')
      .insert([testimonial])
      .select()
      .single()) as any

    if (error) return { data: null, error: error.message }
    return { data, error: null }
  } catch (err) {
    return { data: null, error: err instanceof Error ? err.message : 'Unknown error' }
  }
}

export async function updateTestimonial(id: string, updates: any) {
  try {
    const supabase = await requireAdminClient()
    if (!supabase) return { data: null, error: 'Supabase not configured' }

    const { data, error } = (await supabase
      .from('testimonials')
      .update(updates)
      .eq('id', id)
      .select()
      .single()) as any

    if (error) return { data: null, error: error.message }
    return { data, error: null }
  } catch (err) {
    return { data: null, error: err instanceof Error ? err.message : 'Unknown error' }
  }
}

export async function deleteTestimonial(id: string) {
  try {
    const supabase = await requireAdminClient()
    if (!supabase) return { error: 'Supabase not configured' }

    const { error } = (await supabase.from('testimonials').delete().eq('id', id)) as any
    if (error) return { error: error.message }
    return { error: null }
  } catch (err) {
    return { error: err instanceof Error ? err.message : 'Unknown error' }
  }
}

// ═══════════════════════════════════════════════════════════════
// PROMOTIONS
// ═══════════════════════════════════════════════════════════════

export async function getPromotions() {
  try {
    const supabase = await requireAdminClient()
    if (!supabase) return { data: [], error: 'Supabase not configured' }

    const { data, error } = (await supabase
      .from('promotions')
      .select('*')
      .order('created_at', { ascending: false })) as any

    if (error) return { data: [], error: error.message }
    return { data: data || [], error: null }
  } catch (err) {
    return { data: [], error: err instanceof Error ? err.message : 'Unknown error' }
  }
}

export async function createPromotion(promotion: any) {
  try {
    const supabase = await requireAdminClient()
    if (!supabase) return { data: null, error: 'Supabase not configured' }

    const { data, error } = (await supabase
      .from('promotions')
      .insert([promotion])
      .select()
      .single()) as any

    if (error) return { data: null, error: error.message }
    return { data, error: null }
  } catch (err) {
    return { data: null, error: err instanceof Error ? err.message : 'Unknown error' }
  }
}

export async function updatePromotion(id: string, updates: any) {
  try {
    const supabase = await requireAdminClient()
    if (!supabase) return { data: null, error: 'Supabase not configured' }

    const { data, error } = (await supabase
      .from('promotions')
      .update(updates)
      .eq('id', id)
      .select()
      .single()) as any

    if (error) return { data: null, error: error.message }
    return { data, error: null }
  } catch (err) {
    return { data: null, error: err instanceof Error ? err.message : 'Unknown error' }
  }
}

export async function deletePromotion(id: string) {
  try {
    const supabase = await requireAdminClient()
    if (!supabase) return { error: 'Supabase not configured' }

    const { error } = (await supabase.from('promotions').delete().eq('id', id)) as any
    if (error) return { error: error.message }
    return { error: null }
  } catch (err) {
    return { error: err instanceof Error ? err.message : 'Unknown error' }
  }
}

// ═══════════════════════════════════════════════════════════════
// SETTINGS
// ═══════════════════════════════════════════════════════════════

export async function getSettings(key: string) {
  try {
    const supabase = await requireAdminClient()
    if (!supabase) return { data: null, error: 'Supabase not configured' }

    const { data, error } = (await supabase
      .from('settings')
      .select('value')
      .eq('key', key)
      .single()) as any

    if (error) return { data: null, error: error.message }
    return { data: data?.value, error: null }
  } catch (err) {
    return { data: null, error: err instanceof Error ? err.message : 'Unknown error' }
  }
}

export async function updateSettings(key: string, value: any) {
  try {
    const supabase = await requireAdminClient()
    if (!supabase) return { error: 'Supabase not configured' }

    const { error } = (await supabase
      .from('settings')
      .upsert({ key, value, updated_at: new Date().toISOString() })) as any

    if (error) return { error: error.message }
    return { error: null }
  } catch (err) {
    return { error: err instanceof Error ? err.message : 'Unknown error' }
  }
}

// ═══════════════════════════════════════════════════════════════
// BOOKINGS
// ═══════════════════════════════════════════════════════════════

export async function getBookings(status?: string) {
  try {
    const supabase = await requireAdminClient()
    if (!supabase) return { data: [], error: 'Supabase not configured' }

    let query = supabase
      .from('bookings')
      .select('*, services(name)')
      .order('starts_at', { ascending: false })

    if (status) {
      query = query.eq('status', status)
    }

    const { data, error } = (await query) as any

    if (error) return { data: [], error: error.message }
    return { data: data || [], error: null }
  } catch (err) {
    return { data: [], error: err instanceof Error ? err.message : 'Unknown error' }
  }
}

// K-B3 — Camila cadastra um agendamento direto pela agenda (cliente fixo,
// encaixe avulso), sem Turnstile/rate-limit/hold. Reaproveita `createBooking`
// inteira (conflito de horário 23P01 + espelho tentativo no Google Calendar)
// e só confirma na sequência — evita duplicar a lógica de overlap.
export async function createBookingAsAdmin(input: any) {
  try {
    const supabase = await requireAdminClient()
    if (!supabase) return { success: false, error: 'Supabase not configured' }

    const result = await createBooking(supabase as any, input)
    if (!result.success || !result.booking) return result

    // `result.booking` (BookingResult) nunca traz gcal_event_id — é gravado
    // por um update separado dentro de createBooking, não devolvido por ela.
    // Buscamos aqui, no mesmo update que confirma o status.
    const { data: confirmed, error: confirmError } = (await supabase
      .from('bookings')
      // @ts-expect-error Object type mismatch
      .update({ status: 'confirmed', hold_expires_at: null })
      .eq('id', result.booking.id)
      .select('gcal_event_id')
      .single()) as any

    if (confirmError) {
      return { success: false, error: 'Agendamento criado, mas falhou ao confirmar. Confirme manualmente na lista.' }
    }

    const gcalEventId = confirmed?.gcal_event_id
    if (gcalEventId) {
      try {
        await updateCalendarEvent({
          eventId: gcalEventId,
          title: `${input.customer_name} — ${result.booking.service_name || 'agendamento'}`,
          startTime: input.starts_at,
          endTime: result.booking.ends_at,
          status: 'confirmed',
        })
      } catch (calendarError) {
        console.warn(
          'Failed to confirm Google Calendar event:',
          calendarError instanceof Error ? calendarError.message : String(calendarError)
        )
      }
    }

    return { ...result, booking: { ...result.booking, status: 'confirmed' } }
  } catch (err) {
    return { success: false, error: err instanceof Error ? err.message : 'Unknown error' }
  }
}

// K-B4/K-B6 — série recorrente: Camila cadastra um cliente e uma lista de
// sessões (cada uma com sua própria `starts_at` — não precisa ser semanal
// uniforme, ver suggestWeeklySessions para o atalho de sugestão usado na
// tela); gera todos os bookings de uma vez, agrupados por
// `recurrence_group_id`. Reaproveita createBookingAsAdmin (K-B3) por sessão —
// sucesso parcial: uma sessão em conflito não aborta as demais.
export async function createRecurringBookings(input: any) {
  const { sessions, ...bookingFields } = input
  const supabase = await requireAdminClient()
  if (!supabase) {
    return { successes: [], failures: [{ date: sessions?.[0]?.starts_at, error: 'Supabase not configured' }] }
  }

  const groupId = crypto.randomUUID()

  const successes: any[] = []
  const failures: { date: string; error: string }[] = []

  for (const session of sessions) {
    const result = await createBookingAsAdmin({ ...bookingFields, starts_at: session.starts_at })

    if (!result.success || !result.booking) {
      failures.push({ date: session.starts_at, error: result.error || 'Falha desconhecida' })
      continue
    }

    // Uma sessão criada e confirmada, mas sem recurrence_group_id, vira órfã
    // (some do progresso e do "cancelar restantes"), então uma falha
    // transitória aqui merece uma segunda tentativa antes de desistir.
    let groupError: { message?: string } | null = null
    for (let attempt = 0; attempt < 2; attempt++) {
      const { error } = (await supabase
        .from('bookings')
        // @ts-expect-error Object type mismatch
        .update({ recurrence_group_id: groupId })
        .eq('id', result.booking.id)) as any
      groupError = error
      if (!error) break
    }

    if (groupError) {
      failures.push({ date: session.starts_at, error: 'Criado, mas falhou ao vincular à série' })
      continue
    }

    successes.push({ ...result.booking, recurrence_group_id: groupId })
  }

  return { successes, failures, recurrence_group_id: groupId }
}

export async function updateBookingStatus(id: string, status: string) {
  try {
    const supabase = await requireAdminClient()
    if (!supabase) return { data: null, error: 'Supabase not configured' }

    if (status === 'cancelled') {
      const { data: existing } = (await supabase
        .from('bookings')
        .select('gcal_event_id')
        .eq('id', id)
        .single()) as any

      if (existing?.gcal_event_id) {
        try {
          await deleteCalendarEvent(existing.gcal_event_id)
        } catch (calendarError) {
          console.warn(
            'Failed to delete event from Google Calendar:',
            calendarError instanceof Error ? calendarError.message : String(calendarError)
          )
        }
      }
    }

    const { data, error } = (await supabase
      .from('bookings')
      .update({ status, updated_at: new Date().toISOString() })
      .eq('id', id)
      .select()
      .single()) as any

    if (error) return { data: null, error: error.message }
    return { data, error: null }
  } catch (err) {
    return { data: null, error: err instanceof Error ? err.message : 'Unknown error' }
  }
}
