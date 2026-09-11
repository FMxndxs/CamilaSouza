'use client';

import { useState, useEffect, useRef } from 'react';
import Script from 'next/script';
import { LayerReveal } from '@/components/ui/MotionPrimitives';
import { createBookingsAction, getAvailableSlotsAction } from '@/app/actions/bookings';
import { buildGiftWhatsAppUrl, buildMultiBookingWhatsAppUrl } from '@/lib/utils/whatsapp';
import { useAuth } from '@/hooks/useAuth';
import { isInServiceArea } from '@/lib/booking/serviceArea';
import { formatPriceBRL } from '@/lib/utils/price';
import { intervalsOverlap } from '@/lib/utils/interval';
import { MAX_APPOINTMENTS_PER_BATCH, type Slot } from '@/types/booking';
import type { Service } from '@/types/domain';

interface AgendarFlowProps {
  services: Service[];
}

// Tela inicial escolhe entre agendar para si mesma ou presentear alguém —
// "gift" nunca cria um agendamento real, só monta a mensagem de WhatsApp;
// Camila agenda manualmente depois de conversar com a cliente.
type Mode = 'choice' | 'self' | 'gift';

// 5 etapas: Serviço → Local → Data/Hora → Revisão (carrinho) → Dados de contato.
type Step = 1 | 2 | 3 | 4 | 5;

interface GiftFormData {
  buyerName?: string;
  buyerPhone?: string;
  giftedName?: string;
  serviceId?: string;
  notes?: string;
}

interface Address {
  street?: string;
  number?: string;
  neighborhood?: string;
  city?: string;
  notes?: string;
}

/**
 * O atendimento em construção — passos 1 a 3 preenchem isto. Ao confirmar um
 * horário (passo 3), o draft é empurrado para `appointments` (o carrinho) e
 * limpo, para a cliente poder adicionar outro procedimento do zero.
 */
interface AppointmentDraft {
  service_id?: string;
  location?: 'clinic' | 'home_spa';
  starts_at?: string;
  address?: Address;
}

/** Um item já confirmado no carrinho. */
interface CartAppointment {
  service_id: string;
  location: 'clinic' | 'home_spa';
  starts_at: string;
  address?: Address;
}

interface ContactData {
  customer_name?: string;
  customer_phone?: string;
  customer_email?: string;
  notes?: string;
  website?: string; // Honeypot field - should remain empty
}

const TURNSTILE_SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;

const WHATSAPP_NUMBER = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? '5512988578076';
const WHATSAPP_URL = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
  'Olá, Camila! Gostaria de agendar um horário.'
)}`;

export function AgendarFlow({ services }: AgendarFlowProps) {
  const { user, profile } = useAuth();
  const [mode, setMode] = useState<Mode>('choice');
  const [step, setStep] = useState<Step>(1);
  const [draft, setDraft] = useState<AppointmentDraft>({});
  const [appointments, setAppointments] = useState<CartAppointment[]>([]);
  const [contact, setContact] = useState<ContactData>({});
  const [giftForm, setGiftForm] = useState<GiftFormData>({});
  const [giftError, setGiftError] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [slots, setSlots] = useState<Slot[]>([]);
  const [slotsLoading, setSlotsLoading] = useState(false);
  const [visibleSlotsCount, setVisibleSlotsCount] = useState(9);
  const [turnstileToken, setTurnstileToken] = useState<string>('');
  const [turnstileScriptLoaded, setTurnstileScriptLoaded] = useState(false);
  const [redirectUrl, setRedirectUrl] = useState<string | null>(null);
  const turnstileRef = useRef<HTMLDivElement>(null);

  // Handle redirects to external URLs
  useEffect(() => {
    if (redirectUrl) {
      window.location.href = redirectUrl;
    }
  }, [redirectUrl]);

  // Renderiza o widget Turnstile quando o passo 5 (dados de contato) aparece —
  // sem site key configurada (fase de testes local), o bloco inteiro é pulado.
  useEffect(() => {
    if (!TURNSTILE_SITE_KEY || step !== 5 || !turnstileScriptLoaded || !turnstileRef.current) return;
    const win = window as unknown as {
      turnstile?: {
        render: (el: HTMLElement, opts: { sitekey: string; callback: (token: string) => void }) => string;
        remove: (id: string) => void;
      };
    };
    if (!win.turnstile) return;

    const widgetId = win.turnstile.render(turnstileRef.current, {
      sitekey: TURNSTILE_SITE_KEY,
      callback: setTurnstileToken,
    });
    return () => win.turnstile?.remove(widgetId);
  }, [step, turnstileScriptLoaded]);

  // Valores da cliente logada usados como preenchimento inicial dos campos do
  // passo 5 — derivados a cada render (não gravados em contact) para que ela
  // ainda possa apagar/editar livremente sem o valor "voltar".
  const defaultCustomerName = profile ? `${profile.first_name} ${profile.last_name}`.trim() : '';
  const defaultCustomerPhone = profile?.phone || '';
  const defaultCustomerEmail = user?.email || '';

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const hasSupabase = supabaseUrl && supabaseAnonKey;

  const draftService = services.find((s) => s.id === draft.service_id);
  const showHomeSpaPlanOption = draftService?.allows_home_spa;

  // Preço/total do carrinho — parcial quando algum item não tem price_from
  // conhecido; o total é só informativo, o pagamento continua manual via Pix.
  const cartKnownPrices = appointments
    .map((a) => services.find((s) => s.id === a.service_id)?.price_from)
    .filter((p): p is number => typeof p === 'number');
  const cartTotal = cartKnownPrices.reduce((sum, p) => sum + p, 0);
  const cartTotalLabel =
    cartKnownPrices.length === 0
      ? 'Sob consulta'
      : cartKnownPrices.length === appointments.length
        ? `Total: ${formatPriceBRL(cartTotal)}`
        : `Total parcial: ${formatPriceBRL(cartTotal)} (alguns valores sob consulta)`;

  // Fetch slots when the draft's service changes, filtrando os horários que
  // colidem com um atendimento já confirmado no carrinho — mesma lógica de
  // sobreposição usada para o Google Calendar, só que contra o próprio carrinho.
  useEffect(() => {
    if (!hasSupabase || step !== 3 || !draft.service_id) {
      return;
    }

    const fetchSlots = async () => {
      setSlotsLoading(true);
      try {
        const fromDate = new Date();
        const toDate = new Date(fromDate.getTime() + 30 * 24 * 60 * 60 * 1000);

        const data = await getAvailableSlotsAction(
          draft.service_id!,
          fromDate.toISOString(),
          toDate.toISOString()
        );

        const cartBusy = appointments.map((a) => {
          const svc = services.find((s) => s.id === a.service_id);
          const start = new Date(a.starts_at).getTime();
          const end = start + (svc?.duration_min ?? 60) * 60 * 1000;
          return { start, end };
        });

        const filtered = data.filter((slot) => {
          const slotStart = new Date(slot.slot_start).getTime();
          const slotEnd = new Date(slot.slot_end).getTime();
          return !cartBusy.some((b) => intervalsOverlap(slotStart, slotEnd, b.start, b.end));
        });

        setSlots(filtered);
        setVisibleSlotsCount(9);
      } catch (err) {
        console.warn('Exception fetching slots:', err);
        setSlots([]);
      } finally {
        setSlotsLoading(false);
      }
    };

    fetchSlots();
  }, [draft.service_id, step, hasSupabase, supabaseUrl, supabaseAnonKey, appointments, services]);

  const handleNext = () => {
    setError(null);

    if (step === 1) {
      if (!draft.service_id) {
        setError('Selecione um serviço');
        return;
      }
      setStep(2);
    } else if (step === 2) {
      if (!draft.location) {
        setError('Selecione um local');
        return;
      }
      if (
        draft.location === 'home_spa' &&
        (!draft.address?.street ||
          !draft.address?.number ||
          !draft.address?.neighborhood ||
          !draft.address?.city)
      ) {
        setError('Preencha o endereço completo');
        return;
      }
      setStep(3);
    } else if (step === 3) {
      if (!draft.starts_at) {
        setError('Selecione uma data e hora');
        return;
      }
      // Move o draft confirmado para o carrinho e limpa para o próximo item.
      setAppointments((prev) => [
        ...prev,
        {
          service_id: draft.service_id!,
          location: draft.location!,
          starts_at: draft.starts_at!,
          address: draft.location === 'home_spa' ? draft.address : undefined,
        },
      ]);
      setDraft({});
      setStep(4);
    }
  };

  const handleBack = () => {
    setError(null);
    if (step > 1 && step !== 4) {
      setStep((step - 1) as Step);
    }
  };

  const handleAddAnother = () => {
    setError(null);
    if (appointments.length >= MAX_APPOINTMENTS_PER_BATCH) {
      setError(`Você pode agendar no máximo ${MAX_APPOINTMENTS_PER_BATCH} atendimentos por vez.`);
      return;
    }
    setDraft({});
    setStep(1);
  };

  const handleRemoveAppointment = (index: number) => {
    setAppointments((prev) => prev.filter((_, i) => i !== index));
  };

  const handleContinueToContact = () => {
    setError(null);
    if (appointments.length === 0) {
      setError('Adicione ao menos um atendimento antes de continuar');
      return;
    }
    setStep(5);
  };

  const handleSubmit = async () => {
    setError(null);
    setIsLoading(true);

    try {
      // Honeypot check: if the hidden field is filled, reject silently
      if (contact.website && contact.website.trim().length > 0) {
        console.warn('Honeypot field detected - rejecting submission');
        setError(null);
        setRedirectUrl(WHATSAPP_URL);
        return;
      }

      const customerName = contact.customer_name ?? defaultCustomerName;
      const customerPhone = contact.customer_phone ?? defaultCustomerPhone;
      const customerEmail = contact.customer_email ?? defaultCustomerEmail;

      if (appointments.length === 0 || !customerName || !customerPhone) {
        setError('Preencha todos os campos obrigatórios');
        return;
      }

      if (TURNSTILE_SITE_KEY && !turnstileToken) {
        setError('Confirme que você não é um robô antes de enviar.');
        return;
      }

      const result = await createBookingsAction({
        appointments: appointments.map((a) => ({
          service_id: a.service_id,
          starts_at: a.starts_at,
          location: a.location,
          address:
            a.location === 'home_spa' && a.address
              ? {
                  street: a.address.street || '',
                  number: a.address.number || '',
                  neighborhood: a.address.neighborhood || '',
                  city: a.address.city || '',
                  notes: a.address.notes,
                }
              : null,
        })),
        customer_name: customerName,
        customer_phone: customerPhone,
        customer_email: customerEmail,
        notes: contact.notes,
        user_id: user?.id,
        turnstileToken: turnstileToken || undefined,
      });

      if (!result.success) {
        setError(result.errors[0] || 'Erro ao criar agendamento');
        return;
      }

      const whatsappUrl = buildMultiBookingWhatsAppUrl({
        appointments: result.results.map((r) => {
          const svc = services.find((s) => s.id === r.service_id);
          const cartItem = appointments.find(
            (a) => a.service_id === r.service_id && a.starts_at === r.starts_at
          );
          return {
            serviceName: r.service_name || svc?.name || 'Serviço',
            location: r.location,
            address: r.location === 'home_spa' ? cartItem?.address : undefined,
            startTime: r.starts_at,
            price: svc?.price_from ?? null,
            manageToken: r.token,
          };
        }),
        customerName,
        customerPhone,
        notes: contact.notes,
      });

      setRedirectUrl(whatsappUrl);
    } catch (error) {
      console.error('Error in handleSubmit:', error);
      setError(
        error instanceof Error ? error.message : 'Erro ao processar agendamento'
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleGiftSubmit = () => {
    setGiftError(null);

    if (!giftForm.buyerName || !giftForm.buyerPhone || !giftForm.giftedName || !giftForm.serviceId) {
      setGiftError('Preencha todos os campos obrigatórios');
      return;
    }

    const service = services.find((s) => s.id === giftForm.serviceId);
    const whatsappUrl = buildGiftWhatsAppUrl({
      buyerName: giftForm.buyerName,
      buyerPhone: giftForm.buyerPhone,
      giftedName: giftForm.giftedName,
      serviceName: service?.name || 'Serviço',
      notes: giftForm.notes,
    });

    setRedirectUrl(whatsappUrl);
  };

  const formatDate = (isoString: string) => {
    const date = new Date(isoString);
    return date.toLocaleDateString('pt-BR', {
      weekday: 'short',
      day: '2-digit',
      month: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      timeZone: 'America/Sao_Paulo',
    });
  };

  if (mode === 'choice') {
    return (
      <LayerReveal>
        <div className="text-center">
          <p className="font-body text-sm uppercase tracking-[0.2em] font-semibold text-forest-800">
            Agendamento
          </p>
          <h1 className="mt-4 font-display text-4xl leading-tight text-forest-800">
            Agendar Horário
          </h1>
          <p className="mt-6 font-body text-base text-forest-800">
            Você está agendando para você ou vai presentear alguém?
          </p>
        </div>

        <div className="mt-10 flex flex-col gap-4 sm:flex-row sm:justify-center">
          <button
            onClick={() => setMode('self')}
            className="rounded-full bg-sage-600 px-8 py-4 font-body text-sm font-semibold text-cream-50 transition-colors hover:bg-forest-800"
          >
            Agendar para mim
          </button>
          <button
            onClick={() => setMode('gift')}
            className="rounded-full border border-forest-800 px-8 py-4 font-body text-sm font-semibold text-forest-800 transition-colors hover:bg-forest-800/10"
          >
            Presentear alguém
          </button>
        </div>
      </LayerReveal>
    );
  }

  if (mode === 'gift') {
    return (
      <LayerReveal>
        <div>
          <div className="text-center">
            <p className="font-body text-sm uppercase tracking-[0.2em] font-semibold text-forest-800">
              Presente
            </p>
            <h1 className="mt-4 font-display text-4xl leading-tight text-forest-800">
              Presentear alguém
            </h1>
            <p className="mt-6 font-body text-base text-forest-800">
              Conte pra Camila quem vai receber o presente e qual serviço você tem em mente. Ela
              entra em contato pelo WhatsApp para combinar os detalhes e agendar manualmente.
            </p>
          </div>

          {giftError && (
            <div className="mt-8 rounded-lg border border-red-600/30 bg-red-600/10 p-4">
              <p className="font-body text-sm text-red-700">{giftError}</p>
            </div>
          )}

          <div className="mt-10 space-y-4">
            <input
              type="text"
              placeholder="Seu nome"
              value={giftForm.buyerName || ''}
              onChange={(e) => setGiftForm((prev) => ({ ...prev, buyerName: e.target.value }))}
              className="w-full rounded border border-sand-200 px-4 py-2 font-body text-sm focus:border-sage-600 focus:outline-none"
            />
            <input
              type="tel"
              placeholder="Seu telefone (WhatsApp)"
              value={giftForm.buyerPhone || ''}
              onChange={(e) => setGiftForm((prev) => ({ ...prev, buyerPhone: e.target.value }))}
              className="w-full rounded border border-sand-200 px-4 py-2 font-body text-sm focus:border-sage-600 focus:outline-none"
            />
            <input
              type="text"
              placeholder="Nome de quem vai receber o presente"
              value={giftForm.giftedName || ''}
              onChange={(e) => setGiftForm((prev) => ({ ...prev, giftedName: e.target.value }))}
              className="w-full rounded border border-sand-200 px-4 py-2 font-body text-sm focus:border-sage-600 focus:outline-none"
            />
            <select
              value={giftForm.serviceId || ''}
              onChange={(e) => setGiftForm((prev) => ({ ...prev, serviceId: e.target.value }))}
              className="w-full rounded border border-sand-200 px-4 py-2 font-body text-sm focus:border-sage-600 focus:outline-none"
            >
              <option value="">Qual serviço você deseja presentear?</option>
              {services.map((service) => (
                <option key={service.id} value={service.id}>
                  {service.name}
                </option>
              ))}
            </select>
            <textarea
              placeholder="Observações (opcional)"
              value={giftForm.notes || ''}
              onChange={(e) => setGiftForm((prev) => ({ ...prev, notes: e.target.value }))}
              className="w-full rounded border border-sand-200 px-4 py-2 font-body text-sm focus:border-sage-600 focus:outline-none"
              rows={3}
            />
          </div>

          <div className="mt-12 flex flex-col gap-3 sm:flex-row sm:justify-between">
            <button
              onClick={() => setMode('choice')}
              className="rounded-full border border-forest-800 px-8 py-4 font-body text-sm font-semibold text-forest-800 transition-colors hover:bg-forest-800/10"
            >
              Voltar
            </button>
            <button
              onClick={handleGiftSubmit}
              className="rounded-full bg-sage-600 px-8 py-4 font-body text-sm font-semibold text-cream-50 transition-colors hover:bg-forest-800"
            >
              Enviar pelo WhatsApp
            </button>
          </div>
        </div>
      </LayerReveal>
    );
  }

  if (!hasSupabase && step === 3) {
    return (
      <LayerReveal>
        <div className="text-center">
          <p className="font-body text-sm uppercase tracking-[0.2em] font-semibold text-forest-800">
            Agendamento
          </p>
          <h1 className="mt-4 font-display text-4xl leading-tight text-forest-800">
            Agendar Horário
          </h1>
          <p className="mt-6 font-body text-base text-forest-800">
            Agendamento online temporariamente indisponível neste momento. Fale direto com
            Camila pelo WhatsApp para agendar.
          </p>
          <div className="mt-10">
            <a
              href={WHATSAPP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-full bg-sage-600 px-8 py-4 font-body text-sm text-cream-50 transition-colors hover:bg-forest-800"
            >
              Agendar pelo WhatsApp
            </a>
          </div>
        </div>
      </LayerReveal>
    );
  }

  return (
    <LayerReveal>
      <div>
        {/* Header */}
        <div className="text-center">
          <p className="font-body text-sm uppercase tracking-[0.2em] font-semibold text-forest-800">
            Etapa {step} de 5
          </p>
          <h1 className="mt-4 font-display text-4xl leading-tight text-forest-800">
            Agendar Horário
          </h1>
        </div>

        {/* Error Message */}
        {error && (
          <div className="mt-8 rounded-lg border border-red-600/30 bg-red-600/10 p-4">
            <p className="font-body text-sm text-red-700">{error}</p>
          </div>
        )}

        {/* Step 1: Service Selection */}
        {step === 1 && (
          <div className="mt-10 space-y-4">
            <p className="font-body text-sm text-forest-800">Qual serviço você deseja?</p>
            <div className="space-y-2">
              {services.map((service) => (
                <button
                  key={service.id}
                  onClick={() => {
                    setDraft((prev) => ({ ...prev, service_id: service.id }));
                    setError(null);
                  }}
                  className={`w-full rounded-lg border px-6 py-4 text-left font-body transition-all ${
                    draft.service_id === service.id
                      ? 'border-sage-600 bg-sage-600/10'
                      : 'border-sand-200 hover:border-sage-600/50'
                  }`}
                >
                  <div className="flex items-baseline justify-between gap-4">
                    <p className="font-semibold text-forest-800">{service.name}</p>
                    <p className="whitespace-nowrap font-body text-sm font-semibold text-forest-800">
                      {typeof service.price_from === 'number'
                        ? `a partir de ${formatPriceBRL(service.price_from)}`
                        : 'Sob consulta'}
                    </p>
                  </div>
                  {service.description && (
                    <p className="mt-1 text-sm text-forest-800">{service.description}</p>
                  )}
                  <p className="mt-2 text-xs uppercase tracking-widest font-semibold text-forest-800">
                    ⏱ {service.duration_min} min
                  </p>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Step 2: Location Selection */}
        {step === 2 && (
          <div className="mt-10 space-y-6">
            <p className="font-body text-sm text-forest-800">Onde você prefere o atendimento?</p>
            <div className="space-y-3">
              <button
                onClick={() => {
                  setDraft((prev) => ({ ...prev, location: 'clinic' }));
                  setError(null);
                }}
                className={`w-full rounded-lg border px-6 py-4 text-left font-body transition-all ${
                  draft.location === 'clinic'
                    ? 'border-sage-600 bg-sage-600/10'
                    : 'border-sand-200 hover:border-sage-600/50'
                }`}
              >
                <p className="font-semibold text-forest-800">🏥 Clínica</p>
                <p className="mt-1 text-sm text-forest-800">
                  Atendimento em nossa clínica em São José dos Campos
                </p>
              </button>

              {showHomeSpaPlanOption && (
                <button
                  onClick={() => {
                    setDraft((prev) => ({ ...prev, location: 'home_spa' }));
                    setError(null);
                  }}
                  className={`w-full rounded-lg border px-6 py-4 text-left font-body transition-all ${
                    draft.location === 'home_spa'
                      ? 'border-sage-600 bg-sage-600/10'
                      : 'border-sand-200 hover:border-sage-600/50'
                  }`}
                >
                  <p className="font-semibold text-forest-800">🏡 Home Spa</p>
                  <p className="mt-1 text-sm text-forest-800">
                    Atendimento em sua casa (exclusivo para este serviço)
                  </p>
                </button>
              )}
            </div>

            {/* Home Spa Address Form */}
            {draft.location === 'home_spa' && (
              <div className="mt-6 space-y-4 rounded-lg border border-sand-200 bg-cream-50/50 p-6">
                <p className="font-body text-sm font-semibold text-forest-800">
                  Endereço do atendimento
                </p>
                <input
                  type="text"
                  placeholder="Rua"
                  value={draft.address?.street || ''}
                  onChange={(e) =>
                    setDraft((prev) => ({
                      ...prev,
                      address: { ...prev.address, street: e.target.value },
                    }))
                  }
                  className="w-full rounded border border-sand-200 px-4 py-2 font-body text-sm focus:border-sage-600 focus:outline-none"
                />
                <input
                  type="text"
                  placeholder="Número"
                  value={draft.address?.number || ''}
                  onChange={(e) =>
                    setDraft((prev) => ({
                      ...prev,
                      address: { ...prev.address, number: e.target.value },
                    }))
                  }
                  className="w-full rounded border border-sand-200 px-4 py-2 font-body text-sm focus:border-sage-600 focus:outline-none"
                />
                <input
                  type="text"
                  placeholder="Bairro"
                  value={draft.address?.neighborhood || ''}
                  onChange={(e) =>
                    setDraft((prev) => ({
                      ...prev,
                      address: { ...prev.address, neighborhood: e.target.value },
                    }))
                  }
                  className="w-full rounded border border-sand-200 px-4 py-2 font-body text-sm focus:border-sage-600 focus:outline-none"
                />
                <input
                  type="text"
                  placeholder="Cidade"
                  value={draft.address?.city || ''}
                  onChange={(e) =>
                    setDraft((prev) => ({
                      ...prev,
                      address: { ...prev.address, city: e.target.value },
                    }))
                  }
                  className="w-full rounded border border-sand-200 px-4 py-2 font-body text-sm focus:border-sage-600 focus:outline-none"
                />

                {draft.address?.city && !isInServiceArea(draft.address.city) && (
                  <div className="rounded-lg border border-caramel-500/30 bg-caramel-500/10 p-4">
                    <p className="font-body text-sm text-forest-800">
                      Atendemos Home Spa em São José dos Campos e Jacareí. {draft.address.city}{' '}
                      pode ficar fora da área — combine com Camila pelo{' '}
                      <a
                        href={WHATSAPP_URL}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-forest-800 underline hover:text-forest-800"
                      >
                        WhatsApp
                      </a>
                      . Você ainda pode continuar o agendamento normalmente.
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* Step 3: DateTime Selection */}
        {step === 3 && (
          <div className="mt-10 space-y-4">
            {slotsLoading ? (
              <p className="font-body text-center text-sm text-forest-800">
                Carregando horários disponíveis...
              </p>
            ) : slots.length === 0 ? (
              <div className="rounded-lg border border-sand-200 bg-sand-200/20 p-6 text-center">
                <p className="font-body text-sm text-forest-800">
                  Nenhum horário disponível para o próximo período. Fale com Camila pelo WhatsApp.
                </p>
                <a
                  href={WHATSAPP_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-4 inline-block rounded-full bg-sage-600 px-6 py-3 font-body text-sm text-cream-50 transition-colors hover:bg-forest-800"
                >
                  Agendar pelo WhatsApp
                </a>
              </div>
            ) : (
              <div>
                <p className="font-body text-sm text-forest-800">Escolha uma data e hora:</p>
                <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {slots.slice(0, visibleSlotsCount).map((slot, idx) => (
                    <button
                      key={idx}
                      onClick={() => {
                        setDraft((prev) => ({ ...prev, starts_at: slot.slot_start }));
                        setError(null);
                      }}
                      className={`rounded border px-3 py-2 font-body text-sm font-semibold transition-all ${
                        draft.starts_at === slot.slot_start
                          ? 'border-sage-600 bg-sage-600/10'
                          : 'border-sand-200 hover:border-sage-600/50'
                      }`}
                    >
                      {formatDate(slot.slot_start)}
                    </button>
                  ))}
                </div>
                {visibleSlotsCount < slots.length && (
+                 <button
+                   type="button"
+                   onClick={() => setVisibleSlotsCount((prev) => prev + 9)}
+                   className="mt-4 w-full rounded-full border border-forest-800 px-6 py-3 font-body text-sm font-semibold text-forest-800 transition-colors hover:bg-forest-800/10"
+                 >
+                   Ver mais horários ({slots.length - visibleSlotsCount} restantes)
+                 </button>
+               )}
              </div>
            )}
          </div>
        )}

        {/* Step 4: Review / Cart */}
        {step === 4 && (
          <div className="mt-10 space-y-4">
            <p className="font-body text-sm text-forest-800">Revise seus atendimentos:</p>
            <div className="space-y-3">
              {appointments.map((appointment, index) => {
                const svc = services.find((s) => s.id === appointment.service_id);
                return (
                  <div
                    key={index}
                    className="flex items-start justify-between gap-4 rounded-lg border border-sand-200 bg-sand-200/20 p-4"
                  >
                    <div>
                      <p className="font-semibold text-forest-800">{svc?.name}</p>
                      <p className="mt-1 text-sm text-forest-800">
                        {formatDate(appointment.starts_at)} ·{' '}
                        {appointment.location === 'clinic' ? 'Clínica' : 'Home Spa'}
                      </p>
                      <p className="mt-1 text-sm font-semibold text-forest-800">
                        {typeof svc?.price_from === 'number' ? formatPriceBRL(svc.price_from) : 'Sob consulta'}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRemoveAppointment(index)}
                      className="whitespace-nowrap font-body text-sm text-red-700 underline"
                    >
                      Remover
                    </button>
                  </div>
                );
              })}
            </div>

            <div className="rounded-lg border border-sage-600/30 bg-sage-600/10 p-4">
              <p className="font-body text-sm font-semibold text-forest-800">{cartTotalLabel}</p>
            </div>
          </div>
        )}

        {/* Step 5: Customer Data */}
        {step === 5 && (
          <div className="mt-10 space-y-4">
            <div className="rounded-lg border border-sand-200 bg-sand-200/20 p-4">
              <p className="font-body text-sm text-forest-800">
                {appointments.length} {appointments.length === 1 ? 'atendimento' : 'atendimentos'}{' '}
                selecionado{appointments.length === 1 ? '' : 's'}
              </p>
              <p className="mt-1 font-body text-sm text-forest-800">{cartTotalLabel}</p>
            </div>

            <p className="font-body text-sm text-forest-800">
              Preencha seus dados para completar o agendamento:
            </p>
            <input
              type="text"
              placeholder="Seu nome completo"
              value={contact.customer_name ?? defaultCustomerName}
              onChange={(e) =>
                setContact((prev) => ({ ...prev, customer_name: e.target.value }))
              }
              className="w-full rounded border border-sand-200 px-4 py-2 font-body text-sm focus:border-sage-600 focus:outline-none"
            />
            <input
              type="tel"
              placeholder="Seu telefone (WhatsApp)"
              value={contact.customer_phone ?? defaultCustomerPhone}
              onChange={(e) =>
                setContact((prev) => ({ ...prev, customer_phone: e.target.value }))
              }
              className="w-full rounded border border-sand-200 px-4 py-2 font-body text-sm focus:border-sage-600 focus:outline-none"
            />
            <input
              type="email"
              placeholder="Seu e-mail (opcional)"
              value={contact.customer_email ?? defaultCustomerEmail}
              onChange={(e) =>
                setContact((prev) => ({ ...prev, customer_email: e.target.value }))
              }
              className="w-full rounded border border-sand-200 px-4 py-2 font-body text-sm focus:border-sage-600 focus:outline-none"
            />
            <textarea
              placeholder="Observações (opcional)"
              value={contact.notes || ''}
              onChange={(e) =>
                setContact((prev) => ({ ...prev, notes: e.target.value }))
              }
              className="w-full rounded border border-sand-200 px-4 py-2 font-body text-sm focus:border-sage-600 focus:outline-none"
              rows={3}
            />

            {/* Honeypot field: hidden from real users, catches bots */}
            <input
              type="text"
              name="website"
              value={contact.website || ''}
              onChange={(e) =>
                setContact((prev) => ({ ...prev, website: e.target.value }))
              }
              tabIndex={-1}
              autoComplete="off"
              style={{
                position: 'absolute',
                left: '-9999px',
                opacity: '0',
                pointerEvents: 'none',
              }}
              aria-hidden="true"
            />

            {TURNSTILE_SITE_KEY && (
              <>
                <Script
                  src="https://challenges.cloudflare.com/turnstile/v0/api.js"
                  async
                  defer
                  onLoad={() => setTurnstileScriptLoaded(true)}
                />
                <div ref={turnstileRef} />
              </>
            )}

            <p className="font-body text-sm text-forest-800">
              💡 Observação: não inclua dados sensíveis de saúde aqui. Você pode detalhar isso
              diretamente com Camila no WhatsApp.
            </p>

            <div className="rounded-lg border border-caramel-500/30 bg-caramel-500/10 p-4">
              <p className="font-body text-sm text-forest-800">
                Seu(s) horário(s) ficará(ão) reservado(s) por 30 minutos. O agendamento fica{' '}
                <strong>aguardando confirmação de pagamento</strong> — assim que Camila confirmar
                o Pix, você recebe a confirmação pelo WhatsApp.
              </p>
            </div>
          </div>
        )}

        {/* Navigation Buttons */}
        <div className="mt-12 flex flex-col gap-3 sm:flex-row sm:justify-between">
          {step === 1 && (
            <button
              onClick={() => setMode('choice')}
              disabled={isLoading}
              className="rounded-full border border-forest-800 px-8 py-4 font-body text-sm font-semibold text-forest-800 transition-colors hover:bg-forest-800/10 disabled:opacity-50"
            >
              Voltar
            </button>
          )}
          {step > 1 && step !== 4 && (
            <button
              onClick={handleBack}
              disabled={isLoading}
              className="rounded-full border border-forest-800 px-8 py-4 font-body text-sm font-semibold text-forest-800 transition-colors hover:bg-forest-800/10 disabled:opacity-50"
            >
              Voltar
            </button>
          )}

          {step === 4 ? (
            <div className="flex flex-col gap-3 sm:ml-auto sm:flex-row">
              <button
                onClick={handleAddAnother}
                disabled={isLoading}
                className="rounded-full border border-forest-800 px-8 py-4 font-body text-sm font-semibold text-forest-800 transition-colors hover:bg-forest-800/10 disabled:opacity-50"
              >
                + Adicionar outro procedimento
              </button>
              <button
                onClick={handleContinueToContact}
                disabled={isLoading}
                className="rounded-full bg-sage-600 px-8 py-4 font-body text-sm font-semibold text-cream-50 transition-colors hover:bg-forest-800 disabled:opacity-50"
              >
                Continuar
              </button>
            </div>
          ) : step < 5 ? (
            <button
              onClick={handleNext}
              disabled={isLoading}
              className="rounded-full bg-sage-600 px-8 py-4 font-body text-sm font-semibold text-cream-50 transition-colors hover:bg-forest-800 disabled:opacity-50"
            >
              Próximo
            </button>
          ) : (
            <button
              onClick={handleSubmit}
              disabled={isLoading}
              className="rounded-full bg-sage-600 px-8 py-4 font-body text-sm font-semibold text-cream-50 transition-colors hover:bg-forest-800 disabled:opacity-50"
            >
              {isLoading ? 'Processando...' : 'Confirmar Agendamento'}
            </button>
          )}
        </div>

        {/* Alternative WhatsApp CTA */}
        <div className="mt-8 text-center">
          <p className="font-body text-sm text-forest-800">
            Prefere agendar pelo WhatsApp?{' '}
            <a
              href={WHATSAPP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="text-forest-800 underline hover:text-forest-800"
            >
              Clique aqui
            </a>
          </p>
        </div>
      </div>
    </LayerReveal>
  );
}
