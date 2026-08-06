/* eslint-disable @typescript-eslint/no-explicit-any */
import { redirect } from 'next/navigation';
import Link from 'next/link';
import type { Metadata } from 'next';
import { createClient } from '@/lib/supabase/server';
import { LayerReveal } from '@/components/ui/MotionPrimitives';

export const metadata: Metadata = {
  title: 'Meus Agendamentos — Camila Souza',
  description: 'Acompanhe seus agendamentos com Camila Souza',
};

const STATUS_LABELS: Record<string, string> = {
  pending_confirmation: 'Aguardando confirmação',
  confirmed: 'Confirmado',
  cancelled: 'Cancelado',
  no_show: 'Não compareceu',
  done: 'Concluído',
};

function formatDateTime(isoString: string): string {
  return new Date(isoString).toLocaleDateString('pt-BR', {
    weekday: 'short',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'America/Sao_Paulo',
  });
}

export default async function MinhaContaAgendamentosPage() {
  const client = await createClient();

  if (!client) {
    redirect('/');
  }

  const {
    data: { user },
  } = await (client.auth.getUser() as any);

  if (!user) {
    redirect('/');
  }

  const { data: bookings } = await (client
    .from('bookings')
    .select('id, starts_at, status, manage_token, services(name)')
    .eq('user_id', user.id)
    .order('starts_at', { ascending: false }) as any);

  const list = bookings || [];

  return (
    <LayerReveal>
      <div className="mx-auto max-w-2xl px-6 py-20">
        <p className="font-body text-sm uppercase tracking-[0.2em] text-sage-600">
          Minha conta
        </p>
        <h1 className="mt-4 font-display text-4xl leading-tight text-forest-800">
          Meus agendamentos
        </h1>

        {list.length === 0 ? (
          <p className="mt-10 font-body text-sm text-forest-800/90">
            Nenhum agendamento encontrado. <Link href="/agendar" className="text-sage-600 underline hover:text-forest-800">Agendar um horário</Link>.
          </p>
        ) : (
          <div className="mt-10 space-y-4">
            {list.map((booking: any) => (
              <div key={booking.id} className="rounded-lg border border-sand-200 p-4">
                <p className="font-semibold text-forest-800">{booking.services?.name || 'Serviço'}</p>
                <p className="mt-1 text-sm text-forest-800/90">{formatDateTime(booking.starts_at)}</p>
                <p className="mt-1 text-sm text-forest-800/90">
                  {STATUS_LABELS[booking.status] || booking.status}
                </p>
                <Link
                  href={`/agendamento/${booking.manage_token}`}
                  className="mt-2 inline-block text-sm text-sage-600 underline hover:text-forest-800"
                >
                  Gerenciar agendamento
                </Link>
              </div>
            ))}
          </div>
        )}
      </div>
    </LayerReveal>
  );
}
