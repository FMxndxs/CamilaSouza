/* eslint-disable @typescript-eslint/no-explicit-any, @typescript-eslint/ban-ts-comment */
// @ts-nocheck
'use server'

import { requireAdminClient } from '@/lib/auth/requireAdmin'
import { deleteCalendarEvent } from '@/lib/calendar/google'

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
      .order('created_at', { ascending: false })) as any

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
