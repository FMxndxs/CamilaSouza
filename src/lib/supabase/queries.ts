/**
 * Supabase queries with static fallback support
 *
 * All functions check if NEXT_PUBLIC_SUPABASE_URL is configured.
 * If not configured, they return static fallback data from fallback-data.ts.
 * If configured but Supabase is unreachable, they also fall back to static data
 * to ensure the site remains available (prioritizing uptime over freshness on a marketing site).
 */

import type { Service, HomeSpaPlan, BeforeAfterItem, Testimonial, Promotion } from "@/types/domain";
import { FALLBACK_SERVICES, FALLBACK_HOME_SPA_PLANS, TESTIMONIALS_FALLBACK } from "./fallback-data";
import { createClient } from "./server";

/**
 * Bounds how long a single Supabase query may run before we abort it and fall
 * back to static data. Without this, a slow/unreachable Supabase project (e.g.
 * a paused free-tier instance waking up) hangs the `await` until the Vercel
 * serverless function itself times out (504 FUNCTION_INVOCATION_TIMEOUT),
 * taking down the whole page instead of degrading to fallback data.
 */
const SUPABASE_QUERY_TIMEOUT_MS = 5000;

function abortSignalWithTimeout(timeoutMs = SUPABASE_QUERY_TIMEOUT_MS): AbortSignal {
  const controller = new AbortController();
  setTimeout(() => controller.abort(), timeoutMs);
  return controller.signal;
}

/**
 * Fetch all active services, ordered by sort_order
 * Falls back to static data if Supabase is not configured or unreachable
 */
export async function getServices(): Promise<Service[]> {
  // If Supabase is not configured, use fallback immediately
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL) {
    return FALLBACK_SERVICES;
  }

  try {
    const client = await createClient();
    if (!client) {
      return FALLBACK_SERVICES;
    }

    const { data, error } = await client
      .from("services")
      .select("*")
      .eq("is_active", true)
      .order("sort_order", { ascending: true })
      .abortSignal(abortSignalWithTimeout());

    if (error) {
      console.warn("Error fetching services from Supabase:", error);
      return FALLBACK_SERVICES;
    }

    return (data as Service[]) || FALLBACK_SERVICES;
  } catch (err) {
    console.warn("Exception fetching services:", err);
    return FALLBACK_SERVICES;
  }
}

/**
 * Fetch a single service by slug
 * Returns null if not found
 * Falls back to static data if Supabase is not configured or unreachable
 */
export async function getServiceBySlug(slug: string): Promise<Service | null> {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL) {
    return FALLBACK_SERVICES.find((s) => s.slug === slug) || null;
  }

  try {
    const client = await createClient();
    if (!client) {
      return FALLBACK_SERVICES.find((s) => s.slug === slug) || null;
    }

    const { data, error } = await client
      .from("services")
      .select("*")
      .eq("slug", slug)
      .eq("is_active", true)
      .abortSignal(abortSignalWithTimeout())
      .single();

    if (error) {
      console.warn(`Error fetching service "${slug}" from Supabase:`, error);
      return FALLBACK_SERVICES.find((s) => s.slug === slug) || null;
    }

    return (data as Service | null) || null;
  } catch (err) {
    console.warn(`Exception fetching service "${slug}":`, err);
    return FALLBACK_SERVICES.find((s) => s.slug === slug) || null;
  }
}

/**
 * Fetch all active Home Spa plans, ordered by sort_order
 * Falls back to static data if Supabase is not configured or unreachable
 */
export async function getHomeSpaPlans(): Promise<HomeSpaPlan[]> {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL) {
    return FALLBACK_HOME_SPA_PLANS;
  }

  try {
    const client = await createClient();
    if (!client) {
      return FALLBACK_HOME_SPA_PLANS;
    }

    const { data, error } = await client
      .from("home_spa_plans")
      .select("*")
      .eq("is_active", true)
      .order("sort_order", { ascending: true })
      .abortSignal(abortSignalWithTimeout());

    if (error) {
      console.warn("Error fetching Home Spa plans from Supabase:", error);
      return FALLBACK_HOME_SPA_PLANS;
    }

    return (data as HomeSpaPlan[]) || FALLBACK_HOME_SPA_PLANS;
  } catch (err) {
    console.warn("Exception fetching Home Spa plans:", err);
    return FALLBACK_HOME_SPA_PLANS;
  }
}

/**
 * Fetch all published before/after items, ordered by sort_order
 *
 * CRITICAL: When Supabase is not configured, returns an empty array immediately.
 * Before/after images are real client bodies with LGPD consent tracking in the database.
 * We NEVER fabricate fallback before/after data — that would expose fictional client photos,
 * violating consent principles. An empty array is the correct and expected fallback state
 * until a real Supabase project is provisioned with actual, consented items.
 *
 * The database CHECK constraint ensures published items require consent_signed=true
 * and consent_date is not null, protecting against accidental publication.
 */
export async function getBeforeAfterItems(): Promise<BeforeAfterItem[]> {
  // No Supabase configured: return empty array (not fabricated data)
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL) {
    return [];
  }

  try {
    const client = await createClient();
    if (!client) {
      return [];
    }

    const { data, error } = await client
      .from("before_after")
      .select("*")
      .eq("is_published", true)
      .order("sort_order", { ascending: true })
      .abortSignal(abortSignalWithTimeout());

    if (error) {
      console.warn("Error fetching before/after items from Supabase:", error);
      return [];
    }

    return (data as BeforeAfterItem[]) || [];
  } catch (err) {
    console.warn("Exception fetching before/after items:", err);
    return [];
  }
}

/**
 * Fetch all published testimonials, ordered by sort_order
 * Falls back to static generic testimonials if Supabase is not configured or unreachable
 *
 * The fallback testimonials are clearly fictional placeholders for layout/UX purposes only,
 * not real client data. Real testimonials will come from the database.
 */
export async function getTestimonials(): Promise<Testimonial[]> {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL) {
    return TESTIMONIALS_FALLBACK;
  }

  try {
    const client = await createClient();
    if (!client) {
      return TESTIMONIALS_FALLBACK;
    }

    const { data, error } = await client
      .from("testimonials")
      .select("*")
      .eq("is_published", true)
      .order("sort_order", { ascending: true })
      .abortSignal(abortSignalWithTimeout());

    if (error) {
      console.warn("Error fetching testimonials from Supabase:", error);
      return TESTIMONIALS_FALLBACK;
    }

    return (data as Testimonial[]) || TESTIMONIALS_FALLBACK;
  } catch (err) {
    console.warn("Exception fetching testimonials:", err);
    return TESTIMONIALS_FALLBACK;
  }
}

/**
 * Fetch active promotions currently within their validity window, ordered by sort_order
 *
 * CRITICAL: no static fallback — a promotion that isn't really registered would be a false
 * offer shown to a customer. When Supabase is not configured or unreachable, returns an
 * empty array (same principle as getBeforeAfterItems).
 */
export async function getActivePromotions(): Promise<Promotion[]> {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL) {
    return [];
  }

  try {
    const client = await createClient();
    if (!client) {
      return [];
    }

    const today = new Date().toISOString().slice(0, 10);

    const { data, error } = await client
      .from("promotions")
      .select("*")
      .eq("is_active", true)
      .or(`valid_from.is.null,valid_from.lte.${today}`)
      .or(`valid_until.is.null,valid_until.gte.${today}`)
      .order("sort_order", { ascending: true })
      .abortSignal(abortSignalWithTimeout());

    if (error) {
      console.warn("Error fetching promotions from Supabase:", error);
      return [];
    }

    return (data as Promotion[]) || [];
  } catch (err) {
    console.warn("Exception fetching promotions:", err);
    return [];
  }
}
