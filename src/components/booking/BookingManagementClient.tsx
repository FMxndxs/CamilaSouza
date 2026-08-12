'use client';

import { useState } from 'react';
import { LayerReveal } from '@/components/ui/MotionPrimitives';
import { cancelBookingAction } from '@/app/actions/bookings';

interface BookingManagementClientProps {
  booking: {
    id: string;
    service_name: string;
    starts_at: string;
    ends_at: string;
    status: string;
    customer_name: string;
    location: string;
  };
  token: string;
}

export function BookingManagementClient({
  booking,
  token,
}: BookingManagementClientProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  const formatDate = (isoString: string) => {
    const date = new Date(isoString);
    return date.toLocaleDateString('pt-BR', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      timeZone: 'America/Sao_Paulo',
    });
  };

  const getStatusLabel = (status: string) => {
    const labels: Record<string, string> = {
      pending_confirmation: 'Pendente de Confirmação',
      confirmed: 'Confirmado',
      cancelled: 'Cancelado',
      no_show: 'Não Compareceu',
      done: 'Concluído',
    };
    return labels[status] || status;
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending_confirmation':
        return 'text-forest-800';
      case 'confirmed':
        return 'text-forest-800';
      case 'cancelled':
        return 'text-red-600';
      case 'done':
        return 'text-forest-800';
      case 'no_show':
        return 'text-red-600';
      default:
        return 'text-forest-800';
    }
  };

  const canCancel = ['pending_confirmation', 'confirmed'].includes(booking.status);

  const handleCancel = async () => {
    if (!window.confirm('Deseja realmente cancelar este agendamento?')) {
      return;
    }

    setIsLoading(true);
    setMessage(null);

    try {
      const result = await cancelBookingAction(token);
      if (result.success) {
        setMessage({
          type: 'success',
          text: 'Agendamento cancelado com sucesso. Você será redirecionado...',
        });
        setTimeout(() => {
          // Use window.location for redirect (necessary for full page reload)
          // eslint-disable-next-line @next/next/no-location-assign-relative-destination
          window.location.href = '/';
        }, 2000);
      } else {
        setMessage({
          type: 'error',
          text: result.error || 'Erro ao cancelar agendamento',
        });
      }
    } catch {
      setMessage({
        type: 'error',
        text: 'Erro ao processar cancelamento',
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <LayerReveal>
      <div className="text-center">
        <h1 className="font-display text-4xl leading-tight text-forest-800">
          Seu Agendamento
        </h1>

        <div className="mt-12 space-y-6 rounded-lg border border-sand-200 bg-cream-50/50 p-8 text-left">
          {/* Service */}
          <div>
            <p className="font-body text-sm uppercase tracking-[0.1em] font-semibold text-forest-800">
              Serviço
            </p>
            <p className="mt-2 font-body text-lg text-forest-800">{booking.service_name}</p>
          </div>

          {/* Date and Time */}
          <div>
            <p className="font-body text-sm uppercase tracking-[0.1em] font-semibold text-forest-800">
              Data e Hora
            </p>
            <p className="mt-2 font-body text-lg text-forest-800">
              {formatDate(booking.starts_at)}
            </p>
          </div>

          {/* Location */}
          <div>
            <p className="font-body text-sm uppercase tracking-[0.1em] font-semibold text-forest-800">
              Local
            </p>
            <p className="mt-2 font-body text-lg text-forest-800">
              {booking.location === 'clinic' ? 'Clínica' : 'Home Spa'}
            </p>
          </div>

          {/* Status */}
          <div>
            <p className="font-body text-sm uppercase tracking-[0.1em] font-semibold text-forest-800">
              Status
            </p>
            <p className={`mt-2 font-body text-lg ${getStatusColor(booking.status)}`}>
              {getStatusLabel(booking.status)}
            </p>
          </div>

          {/* Name */}
          <div>
            <p className="font-body text-sm uppercase tracking-[0.1em] font-semibold text-forest-800">
              Nome
            </p>
            <p className="mt-2 font-body text-lg text-forest-800">{booking.customer_name}</p>
          </div>
        </div>

        {/* Message */}
        {message && (
          <div
            className={`mt-8 rounded-lg p-4 ${
              message.type === 'success'
                ? 'border border-sage-600/30 bg-sage-600/10 text-sage-700'
                : 'border border-red-600/30 bg-red-600/10 text-red-700'
            }`}
          >
            <p className="font-body text-sm">{message.text}</p>
          </div>
        )}

        {/* Actions */}
        <div className="mt-12 flex flex-col gap-4 sm:flex-row sm:justify-center">
          {canCancel && (
            <button
              onClick={handleCancel}
              disabled={isLoading}
              className="rounded-full border border-red-600 px-8 py-4 font-body text-sm text-red-600 transition-colors hover:bg-red-600/10 disabled:opacity-50"
            >
              {isLoading ? 'Cancelando...' : 'Cancelar Agendamento'}
            </button>
          )}

          <a
            href={`https://wa.me/${process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? '5512988578076'}`}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-full bg-sage-600 px-8 py-4 font-body text-sm text-cream-50 transition-colors hover:bg-forest-800"
          >
            Falar com Camila
          </a>
        </div>

        {!canCancel && (
          <p className="mt-6 font-body text-sm text-forest-800 uppercase tracking-[0.08em]">
            Este agendamento não pode ser cancelado ou modificado. Fale com Camila se tiver
            dúvidas.
          </p>
        )}
      </div>
    </LayerReveal>
  );
}
