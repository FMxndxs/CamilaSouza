/* eslint-disable @typescript-eslint/no-explicit-any */
/**
 * Supabase Database types (auto-generated from schema)
 * Can be extended with `npx supabase gen types typescript --project-id <id> > src/types/database.ts`
 */

export type Database = {
  public: {
    Tables: {
      services: {
        Row: {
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
        };
        Insert: {
          id?: string;
          name: string;
          slug: string;
          description?: string | null;
          duration_min?: number;
          price_from?: number | null;
          allows_home_spa?: boolean;
          indications?: string[] | null;
          contraindications?: string[] | null;
          is_active?: boolean;
          sort_order?: number;
          created_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          slug?: string;
          description?: string | null;
          duration_min?: number;
          price_from?: number | null;
          allows_home_spa?: boolean;
          indications?: string[] | null;
          contraindications?: string[] | null;
          is_active?: boolean;
          sort_order?: number;
          created_at?: string;
        };
      };
      availability_rules: {
        Row: {
          id: string;
          weekday: number;
          start_time: string;
          end_time: string;
          is_active: boolean;
        };
        Insert: {
          id?: string;
          weekday: number;
          start_time: string;
          end_time: string;
          is_active?: boolean;
        };
        Update: {
          id?: string;
          weekday?: number;
          start_time?: string;
          end_time?: string;
          is_active?: boolean;
        };
      };
      time_off: {
        Row: {
          id: string;
          starts_at: string;
          ends_at: string;
          reason: string | null;
        };
        Insert: {
          id?: string;
          starts_at: string;
          ends_at: string;
          reason?: string | null;
        };
        Update: {
          id?: string;
          starts_at?: string;
          ends_at?: string;
          reason?: string | null;
        };
      };
      bookings: {
        Row: {
          id: string;
          service_id: string;
          starts_at: string;
          ends_at: string;
          customer_name: string;
          customer_phone: string;
          customer_email: string | null;
          notes: string | null;
          location: string;
          address: any | null;
          status: string;
          hold_expires_at: string | null;
          gcal_event_id: string | null;
          manage_token: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          service_id: string;
          starts_at: string;
          ends_at: string;
          customer_name: string;
          customer_phone: string;
          customer_email?: string | null;
          notes?: string | null;
          location: string;
          address?: any | null;
          status?: string;
          hold_expires_at?: string | null;
          gcal_event_id?: string | null;
          manage_token?: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          service_id?: string;
          starts_at?: string;
          ends_at?: string;
          customer_name?: string;
          customer_phone?: string;
          customer_email?: string | null;
          notes?: string | null;
          location?: string;
          address?: any | null;
          status?: string;
          hold_expires_at?: string | null;
          gcal_event_id?: string | null;
          manage_token?: string;
          created_at?: string;
          updated_at?: string;
        };
      };
      before_after: {
        Row: {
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
          created_at: string;
        };
        Insert: {
          id?: string;
          service_id?: string | null;
          image_before: string;
          image_after: string;
          caption?: string | null;
          session_label?: string | null;
          consent_signed?: boolean;
          consent_date?: string | null;
          is_published?: boolean;
          sort_order?: number;
          created_at?: string;
        };
        Update: {
          id?: string;
          service_id?: string | null;
          image_before?: string;
          image_after?: string;
          caption?: string | null;
          session_label?: string | null;
          consent_signed?: boolean;
          consent_date?: string | null;
          is_published?: boolean;
          sort_order?: number;
          created_at?: string;
        };
      };
      testimonials: {
        Row: {
          id: string;
          customer_name: string;
          body: string;
          rating: number | null;
          service_id: string | null;
          is_published: boolean;
          sort_order: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          customer_name: string;
          body: string;
          rating?: number | null;
          service_id?: string | null;
          is_published?: boolean;
          sort_order?: number;
          created_at?: string;
        };
        Update: {
          id?: string;
          customer_name?: string;
          body?: string;
          rating?: number | null;
          service_id?: string | null;
          is_published?: boolean;
          sort_order?: number;
          created_at?: string;
        };
      };
      promotions: {
        Row: {
          id: string;
          title: string;
          description: string | null;
          image_url: string | null;
          valid_from: string | null;
          valid_until: string | null;
          is_active: boolean;
          sort_order: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          title: string;
          description?: string | null;
          image_url?: string | null;
          valid_from?: string | null;
          valid_until?: string | null;
          is_active?: boolean;
          sort_order?: number;
          created_at?: string;
        };
        Update: {
          id?: string;
          title?: string;
          description?: string | null;
          image_url?: string | null;
          valid_from?: string | null;
          valid_until?: string | null;
          is_active?: boolean;
          sort_order?: number;
          created_at?: string;
        };
      };
      home_spa_plans: {
        Row: {
          id: string;
          name: string;
          duration_min: number;
          frequency_per_week: number;
          description: string | null;
          price: number | null;
          is_active: boolean;
          sort_order: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          duration_min: number;
          frequency_per_week: number;
          description?: string | null;
          price?: number | null;
          is_active?: boolean;
          sort_order?: number;
          created_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          duration_min?: number;
          frequency_per_week?: number;
          description?: string | null;
          price?: number | null;
          is_active?: boolean;
          sort_order?: number;
          created_at?: string;
        };
      };
      settings: {
        Row: {
          key: string;
          value: any;
          updated_at: string;
        };
        Insert: {
          key: string;
          value: any;
          updated_at?: string;
        };
        Update: {
          key?: string;
          value?: any;
          updated_at?: string;
        };
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};
