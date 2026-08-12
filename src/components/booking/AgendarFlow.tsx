'use client';

import { useState, useEffect, useRef } from 'react';
import Script from 'next/script';
import { LayerReveal } from '@/components/ui/MotionPrimitives';
import { createBookingAction, getAvailableSlotsAction } from '@/app/actions/bookings';
import { buildBookingWhatsAppUrl } from '@/lib/utils/whatsapp';
import { useAuth } from '@/hooks/useAuth';
import { isInServiceArea } from '@/lib/booking/serviceArea';
import type { Slot } from '@/types/booking';
import type { Service } from '@/types/domain';
import { bookingFormSchema } from '@/lib/validations/booking';
import type { BookingFormData } from '@/lib/validations/booking';

interface AgendarFlowProps {
  services: Service[];
}

type Step = 1 | 2 | 3 | 4;

interface FormData {
  service_id?: string;
  location?: 'clinic' | 'home_spa';
  starts_at?: string;
  customer_name?: string;
  customer_phone?: string;
  customer_email?: string;
  notes?: string;
  website?: string; // Honeypot field - should remain empty
  address?: {
    street?: string;
    number?: string;
    neighborhood?: string;
    city?: string;
    notes?: string;
  };
}

const TURNSTILE_SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;

const WHATSAPP_NUMBER = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? '5512988578076';
const WHATSAPP_URL = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
  'Olá, Camila! Gostaria de agendar um horário.'
)}`;

export function AgendarFlow({ services }: AgendarFlowProps) {
  const { user, profile } = useAuth();
  const [step, setStep] = useState<Step>(1);
  const [formData, setFormData] = useState<FormData>({});
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [slots, setSlots] = useState<Slot[]>([]);
  const [slotsLoading, setSlotsLoading] = useState(false);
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

  // Renderiza o widget Turnstile quando o passo 4 (dados de contato) aparece —
  // sem site key configurada (fase de testes local), o bloco inteiro é pulado.
  useEffect(() => {
    if (!TURNSTILE_SITE_KEY || step !== 4 || !turnstileScriptLoaded || !turnstileRef.current) return;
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
  // passo 4 — derivados a cada render (não gravados em formData) para que ela
  // ainda possa apagar/editar livremente sem o valor "voltar".
  const defaultCustomerName = profile ? `${profile.first_name} ${profile.last_name}`.trim() : '';
  const defaultCustomerPhone = profile?.phone || '';
  const defaultCustomerEmail = user?.email || '';

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const hasSupabase = supabaseUrl && supabaseAnonKey;

  const selectedService = services.find((s) => s.id === formData.service_id);
  const showHomeSpaPlanOption = selectedService?.allows_home_spa;

  // Fetch slots when date changes
  useEffect(() => {
    if (!hasSupabase || step !== 3 || !formData.service_id) {
      return;
    }

    const fetchSlots = async () => {
      setSlotsLoading(true);
      try {
        // We'll just get slots for the next 7 days for demo
        const fromDate = new Date();
        const toDate = new Date(fromDate.getTime() + 7 * 24 * 60 * 60 * 1000);

        const data = await getAvailableSlotsAction(
          formData.service_id!,
          fromDate.toISOString(),
          toDate.toISOString()
        );
        setSlots(data);
      } catch (err) {
        console.warn('Exception fetching slots:', err);
        setSlots([]);
      } finally {
        setSlotsLoading(false);
      }
    };

    fetchSlots();
  }, [formData.service_id, step, hasSupabase, supabaseUrl, supabaseAnonKey]);

  const handleNext = () => {
    setError(null);

    // Validate current step
    if (step === 1) {
      if (!formData.service_id) {
        setError('Selecione um serviço');
        return;
      }
      setStep(2);
    } else if (step === 2) {
      if (!formData.location) {
        setError('Selecione um local');
        return;
      }
      if (
        formData.location === 'home_spa' &&
        (!formData.address?.street ||
          !formData.address?.number ||
          !formData.address?.neighborhood ||
          !formData.address?.city)
      ) {
        setError('Preencha o endereço completo');
        return;
      }
      setStep(3);
    } else if (step === 3) {
      if (!formData.starts_at) {
        setError('Selecione uma data e hora');
        return;
      }
      setStep(4);
    }
  };

  const handleBack = () => {
    setError(null);
    if (step > 1) {
      setStep((step - 1) as Step);
    }
  };

  const handleSubmit = async () => {
    setError(null);
    setIsLoading(true);

    try {
      // Honeypot check: if the hidden field is filled, reject silently
      if (formData.website && formData.website.trim().length > 0) {
        // Silently pretend success (don't reveal it's a bot trap)
        // Show a generic success message
        console.warn('Honeypot field detected - rejecting submission');
        setError(null);
        // Pretend success to avoid revealing the honeypot
        setRedirectUrl(WHATSAPP_URL);
        return;
      }

      const customerName = formData.customer_name ?? defaultCustomerName;
      const customerPhone = formData.customer_phone ?? defaultCustomerPhone;
      const customerEmail = formData.customer_email ?? defaultCustomerEmail;

      if (!formData.service_id || !formData.starts_at || !customerName || !customerPhone || !formData.location) {
        setError('Preencha todos os campos obrigatórios');
        return;
      }

      if (TURNSTILE_SITE_KEY && !turnstileToken) {
        setError('Confirme que você não é um robô antes de enviar.');
        return;
      }

      // Validate form data
      const validationData: BookingFormData = {
        service_id: formData.service_id,
        starts_at: formData.starts_at,
        customer_name: customerName,
        customer_phone: customerPhone,
        customer_email: customerEmail,
        notes: formData.notes,
        location: formData.location,
        address:
          formData.location === 'home_spa' && formData.address
            ? {
                street: formData.address.street || '',
                number: formData.address.number || '',
                neighborhood: formData.address.neighborhood || '',
                city: formData.address.city || '',
                notes: formData.address.notes,
              }
            : null,
      };

      const validated = bookingFormSchema.parse(validationData);

      // Create booking
      const result = await createBookingAction({
        ...validated,
        user_id: user?.id,
        turnstileToken: turnstileToken || undefined,
      });

      if (!result.success) {
        setError(result.error || 'Erro ao criar agendamento');
        return;
      }

      // Build WhatsApp URL for Camila
      const whatsappUrl = buildBookingWhatsAppUrl({
        serviceName: selectedService?.name || 'Serviço',
        location: validated.location,
        address: validated.address || undefined,
        startTime: validated.starts_at,
        customerName: validated.customer_name,
        customerPhone: validated.customer_phone,
        notes: validated.notes,
        manageToken: result.token!,
        price: selectedService?.price_from ?? null,
      });

      // Redirect to WhatsApp with pre-filled message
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
            Etapa {step} de 4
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
                    setFormData((prev) => ({ ...prev, service_id: service.id }));
                    setError(null);
                  }}
                  className={`w-full rounded-lg border px-6 py-4 text-left font-body transition-all ${
                    formData.service_id === service.id
                      ? 'border-sage-600 bg-sage-600/10'
                      : 'border-sand-200 hover:border-sage-600/50'
                  }`}
                >
                  <p className="font-semibold text-forest-800">{service.name}</p>
                  {service.description && (
                    <p className="mt-1 text-sm text-forest-800">{service.description}</p>
                  )}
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
                  setFormData((prev) => ({ ...prev, location: 'clinic' }));
                  setError(null);
                }}
                className={`w-full rounded-lg border px-6 py-4 text-left font-body transition-all ${
                  formData.location === 'clinic'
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
                    setFormData((prev) => ({ ...prev, location: 'home_spa' }));
                    setError(null);
                  }}
                  className={`w-full rounded-lg border px-6 py-4 text-left font-body transition-all ${
                    formData.location === 'home_spa'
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
            {formData.location === 'home_spa' && (
              <div className="mt-6 space-y-4 rounded-lg border border-sand-200 bg-cream-50/50 p-6">
                <p className="font-body text-sm font-semibold text-forest-800">
                  Endereço do atendimento
                </p>
                <input
                  type="text"
                  placeholder="Rua"
                  value={formData.address?.street || ''}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      address: { ...prev.address, street: e.target.value },
                    }))
                  }
                  className="w-full rounded border border-sand-200 px-4 py-2 font-body text-sm focus:border-sage-600 focus:outline-none"
                />
                <input
                  type="text"
                  placeholder="Número"
                  value={formData.address?.number || ''}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      address: { ...prev.address, number: e.target.value },
                    }))
                  }
                  className="w-full rounded border border-sand-200 px-4 py-2 font-body text-sm focus:border-sage-600 focus:outline-none"
                />
                <input
                  type="text"
                  placeholder="Bairro"
                  value={formData.address?.neighborhood || ''}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      address: { ...prev.address, neighborhood: e.target.value },
                    }))
                  }
                  className="w-full rounded border border-sand-200 px-4 py-2 font-body text-sm focus:border-sage-600 focus:outline-none"
                />
                <input
                  type="text"
                  placeholder="Cidade"
                  value={formData.address?.city || ''}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      address: { ...prev.address, city: e.target.value },
                    }))
                  }
                  className="w-full rounded border border-sand-200 px-4 py-2 font-body text-sm focus:border-sage-600 focus:outline-none"
                />

                {formData.address?.city && !isInServiceArea(formData.address.city) && (
                  <div className="rounded-lg border border-caramel-500/30 bg-caramel-500/10 p-4">
                    <p className="font-body text-sm text-forest-800">
                      Atendemos Home Spa em São José dos Campos e Jacareí. {formData.address.city}{' '}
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
                  {slots.slice(0, 18).map((slot, idx) => (
                    <button
                      key={idx}
                      onClick={() => {
                        setFormData((prev) => ({ ...prev, starts_at: slot.slot_start }));
                        setError(null);
                      }}
                      className={`rounded border px-3 py-2 font-body text-sm font-semibold transition-all ${
                        formData.starts_at === slot.slot_start
                          ? 'border-sage-600 bg-sage-600/10'
                          : 'border-sand-200 hover:border-sage-600/50'
                      }`}
                    >
                      {formatDate(slot.slot_start)}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Step 4: Customer Data */}
        {step === 4 && (
          <div className="mt-10 space-y-4">
            <div className="rounded-lg border border-sand-200 bg-sand-200/20 p-4">
              <p className="font-body text-sm text-forest-800">
                {selectedService?.name}
                {' — '}
                {typeof selectedService?.price_from === 'number'
                  ? `a partir de R$ ${selectedService.price_from.toFixed(2).replace('.', ',')}`
                  : 'Sob consulta'}
              </p>
            </div>

            <p className="font-body text-sm text-forest-800">
              Preencha seus dados para completar o agendamento:
            </p>
            <input
              type="text"
              placeholder="Seu nome completo"
              value={formData.customer_name ?? defaultCustomerName}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, customer_name: e.target.value }))
              }
              className="w-full rounded border border-sand-200 px-4 py-2 font-body text-sm focus:border-sage-600 focus:outline-none"
            />
            <input
              type="tel"
              placeholder="Seu telefone (WhatsApp)"
              value={formData.customer_phone ?? defaultCustomerPhone}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, customer_phone: e.target.value }))
              }
              className="w-full rounded border border-sand-200 px-4 py-2 font-body text-sm focus:border-sage-600 focus:outline-none"
            />
            <input
              type="email"
              placeholder="Seu e-mail (opcional)"
              value={formData.customer_email ?? defaultCustomerEmail}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, customer_email: e.target.value }))
              }
              className="w-full rounded border border-sand-200 px-4 py-2 font-body text-sm focus:border-sage-600 focus:outline-none"
            />
            <textarea
              placeholder="Observações (opcional)"
              value={formData.notes || ''}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, notes: e.target.value }))
              }
              className="w-full rounded border border-sand-200 px-4 py-2 font-body text-sm focus:border-sage-600 focus:outline-none"
              rows={3}
            />

            {/* Honeypot field: hidden from real users, catches bots */}
            <input
              type="text"
              name="website"
              value={formData.website || ''}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, website: e.target.value }))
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
                Seu horário ficará reservado por 30 minutos. O agendamento fica{' '}
                <strong>aguardando confirmação de pagamento</strong> — assim que Camila confirmar
                o Pix, você recebe a confirmação pelo WhatsApp.
              </p>
            </div>
          </div>
        )}

        {/* Navigation Buttons */}
        <div className="mt-12 flex flex-col gap-3 sm:flex-row sm:justify-between">
          {step > 1 && (
            <button
              onClick={handleBack}
              disabled={isLoading}
              className="rounded-full border border-forest-800 px-8 py-4 font-body text-sm font-semibold text-forest-800 transition-colors hover:bg-forest-800/10 disabled:opacity-50"
            >
              Voltar
            </button>
          )}

          {step < 4 ? (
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
