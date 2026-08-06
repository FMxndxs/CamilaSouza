/* eslint-disable @typescript-eslint/no-explicit-any */
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { createClient } from '@/lib/supabase/server';
import { LayerReveal } from '@/components/ui/MotionPrimitives';
import { BookingManagementClient } from '@/components/booking/BookingManagementClient';

export const metadata: Metadata = {
  title: 'Gerenciar Agendamento — Camila Souza',
  description: 'Visualize, cancele ou remarque seu agendamento',
};

interface PageProps {
  params: Promise<{ token: string }>;
}

export default async function BookingManagementPage({ params }: PageProps) {
  const { token } = await params;

  // Validate token format
  if (!token.match(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i)) {
    notFound();
  }

  // Try to fetch booking from Supabase
  let booking: {
    id: string;
    service_name: string;
    starts_at: string;
    ends_at: string;
    status: string;
    customer_name: string;
    location: string;
  } | null = null;
  let supabaseConfigured = false;

  if (process.env.NEXT_PUBLIC_SUPABASE_URL) {
    supabaseConfigured = true;
    try {
      const client = await createClient();
      if (client) {
        // @ts-expect-error Supabase types not fully available
        const { data, error } = await (client.rpc('get_booking_by_token', {
          p_token: token,
        }) as any);

        if (error) {
          console.warn('Error fetching booking:', error);
        } else if (data && Array.isArray(data) && (data as any).length > 0) {
          booking = (data as any)[0];
        }
      }
    } catch (error) {
      console.warn('Exception fetching booking:', error);
    }
  }

  // If booking not found and Supabase is configured, return 404
  if (!booking && supabaseConfigured) {
    notFound();
  }

  return (
    <main className="flex flex-1 flex-col">
      <section className="mx-auto w-full max-w-2xl px-6 py-20">
        {!supabaseConfigured ? (
          <LayerReveal>
            <div className="text-center">
              <h1 className="font-display text-4xl leading-tight text-forest-800">
                Agendamento
              </h1>
              <p className="mt-6 font-body text-base text-forest-800/90">
                Agendamento online temporariamente indisponível. Fale diretamente com Camila
                pelo WhatsApp para gerenciar seu agendamento.
              </p>
              <div className="mt-10">
                <a
                  href={`https://wa.me/${process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? '5512988578076'}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-full bg-sage-600 px-8 py-4 font-body text-sm text-cream-50 transition-colors hover:bg-forest-800"
                >
                  Falar com Camila
                </a>
              </div>
            </div>
          </LayerReveal>
        ) : booking ? (
          <BookingManagementClient booking={booking} token={token} />
        ) : (
          <LayerReveal>
            <div className="text-center">
              <h1 className="font-display text-4xl leading-tight text-forest-800">
                Agendamento não encontrado
              </h1>
              <p className="mt-6 font-body text-base text-forest-800/90">
                Desculpe, não conseguimos encontrar este agendamento. Verifique o link ou fale
                com Camila pelo WhatsApp.
              </p>
              <div className="mt-10">
                <a
                  href={`https://wa.me/${process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? '5512988578076'}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-full bg-sage-600 px-8 py-4 font-body text-sm text-cream-50 transition-colors hover:bg-forest-800"
                >
                  Falar com Camila
                </a>
              </div>
            </div>
          </LayerReveal>
        )}
      </section>
    </main>
  );
}
