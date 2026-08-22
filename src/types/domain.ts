/**
 * Domain types for Camila Souza estética booking system
 * Maps to schema defined in docs/database/migrations/101_camila_domain.sql
 */

export interface Service {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  duration_min: number;
  price_from: number | null;
  allows_home_spa: boolean;
  indications: string[] | null;
  contraindications: string[] | null;
  is_active: boolean;
  sort_order: number;
  created_at: string;
}

export interface HomeSpaPlan {
  id: string;
  name: string;
  duration_min: number;
  frequency_per_week: number;
  description: string | null;
  price: number | null;
  is_active: boolean;
  sort_order: number;
  created_at: string;
}

export interface BeforeAfterItem {
  id: string;
  service_id: string | null;
  image_before: string;
  image_after: string;
  caption: string | null;
  session_label: string | null;
  consent_signed: boolean;
  consent_date: string | null;
  is_published: boolean;
  sort_order: number;
  created_at?: string;
}

export interface UserProfile {
  id: string;
  first_name: string;
  last_name: string;
  phone: string;
  address: Record<string, unknown> | null;
  created_at: string;
}

export interface Testimonial {
  id: string;
  customer_name: string;
  body: string | null;
  screenshot_url: string | null;
  rating: number | null;
  service_id: string | null;
  is_published: boolean;
  sort_order: number;
  created_at?: string;
}

export interface Promotion {
  id: string;
  title: string;
  description: string | null;
  image_url: string | null;
  valid_from: string | null;
  valid_until: string | null;
  is_active: boolean;
  sort_order: number;
  created_at?: string;
}
