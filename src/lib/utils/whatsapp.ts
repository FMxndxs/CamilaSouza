/**
 * WhatsApp message builder for booking flow
 * Ported from FMxndxs/TattooRepo
 */

import { formatPriceBRL } from '@/lib/utils/price';

const DEPOSIT_INFO_MESSAGE = [
  'Confirmação de agendamento:',
  'Para garantir a exclusividade do seu horário, a reserva é confirmada mediante o pagamento de um sinal de R$100,00.',
  'Chave pix: 434 770 498 45',
  'ATENÇÃO: O horário permanece reservado por 30 minutos, aguardando a confirmação e o envio do comprovante do pagamento.',
  'Caso o pagamento não seja realizado dentro desse período, o agendamento será cancelado automaticamente e o horário ficará novamente disponível para outras clientes.',
  '_Essa política nos ajuda a manter uma agenda organizada e proporcionar uma experiência especial e personalizada a cada cliente._🤍',
].join('\n');

interface BuildBookingWhatsAppUrlParams {
  serviceName: string;
  location: 'clinic' | 'home_spa';
  address?: {
    street?: string;
    number?: string;
    neighborhood?: string;
    city?: string;
  };
  startTime: string; // ISO datetime
  customerName: string;
  customerPhone: string;
  notes?: string;
  manageToken: string;
  siteUrl?: string;
  price?: number | null;
}

/**
 * Format datetime to pt-BR locale
 */
function formatDateTimePtBR(isoString: string): string {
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
}

/**
 * Build WhatsApp message and URL for booking confirmation handoff
 * Sends to Camila's WhatsApp number with booking details and management link
 */
export function buildBookingWhatsAppUrl(params: BuildBookingWhatsAppUrlParams): string {
  const whatsappNumber = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? '5512988578076';
  const siteUrl = params.siteUrl || process.env.NEXT_PUBLIC_SITE_URL || 'https://camilasouza.com.br';
  const manageUrl = `${siteUrl}/agendamento/${params.manageToken}`;

  // Build message parts
  const messageParts: string[] = [
    '🗓️ Novo Agendamento Recebido',
    '',
    `📌 Serviço: ${params.serviceName}`,
    `👤 Cliente: ${params.customerName}`,
    `📱 Telefone: ${params.customerPhone}`,
    `📅 Data/Hora: ${formatDateTimePtBR(params.startTime)}`,
    `📍 Local: ${params.location === 'clinic' ? '🏥 Clínica' : '🏡 Home Spa'}`,
  ];

  // Add address if home_spa
  if (params.location === 'home_spa' && params.address) {
    const addressStr = [
      params.address.street,
      params.address.number,
      params.address.neighborhood,
      params.address.city,
    ]
      .filter(Boolean)
      .join(', ');

    if (addressStr) {
      messageParts.push(`Endereço: ${addressStr}`);
    }
  }

  // Add notes if present
  if (params.notes && params.notes.trim()) {
    messageParts.push(`📝 Observações: ${params.notes}`);
  }

  // Add price (when known) and the Pix payment instruction — pagamento é
  // sempre offline/manual, o site nunca processa cobrança.
  if (typeof params.price === 'number') {
    messageParts.push(`💰 Valor: ${formatPriceBRL(params.price)}`);
  }
  messageParts.push('💳 Pagamento via Pix — envie o comprovante aqui para eu confirmar.');

  // Add management link
  messageParts.push('', `Gerenciar agendamento: ${manageUrl}`);

  const message = messageParts.join('\n');
  const encodedMessage = encodeURIComponent(message);

  return `https://wa.me/${whatsappNumber}?text=${encodedMessage}`;
}

interface MultiBookingAppointment {
  serviceName: string;
  location: 'clinic' | 'home_spa';
  address?: {
    street?: string;
    number?: string;
    neighborhood?: string;
    city?: string;
  };
  startTime: string; // ISO datetime
  price?: number | null;
  manageToken: string;
}

interface BuildMultiBookingWhatsAppUrlParams {
  appointments: MultiBookingAppointment[];
  customerName: string;
  customerPhone: string;
  notes?: string;
  siteUrl?: string;
}

/**
 * Build WhatsApp message and URL for a batch of bookings created in a single
 * wizard submission (I-B28 — carrinho de atendimentos). Uma mensagem só,
 * listando cada atendimento com seu próprio link de gerenciar, mais o total
 * (só dos itens com preço conhecido) e a instrução de Pix.
 */
export function buildMultiBookingWhatsAppUrl(params: BuildMultiBookingWhatsAppUrlParams): string {
  const whatsappNumber = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? '5512988578076';
  const siteUrl = params.siteUrl || process.env.NEXT_PUBLIC_SITE_URL || 'https://camilasouza.com.br';

  const messageParts: string[] = [
    '🗓️ Novo Agendamento Recebido (múltiplos atendimentos)',
    '',
    `👤 Cliente: ${params.customerName}`,
    `📱 Telefone: ${params.customerPhone}`,
    '',
  ];

  const knownPrices: number[] = [];

  params.appointments.forEach((appointment, index) => {
    messageParts.push(`— Atendimento ${index + 1} —`);
    messageParts.push(`📌 Serviço: ${appointment.serviceName}`);
    messageParts.push(`📅 Data/Hora: ${formatDateTimePtBR(appointment.startTime)}`);
    messageParts.push(`📍 Local: ${appointment.location === 'clinic' ? '🏥 Clínica' : '🏡 Home Spa'}`);

    if (appointment.location === 'home_spa' && appointment.address) {
      const addressStr = [
        appointment.address.street,
        appointment.address.number,
        appointment.address.neighborhood,
        appointment.address.city,
      ]
        .filter(Boolean)
        .join(', ');
      if (addressStr) {
        messageParts.push(`Endereço: ${addressStr}`);
      }
    }

    if (typeof appointment.price === 'number') {
      messageParts.push(`💰 Valor: ${formatPriceBRL(appointment.price)}`);
      knownPrices.push(appointment.price);
    }

    messageParts.push(`Gerenciar: ${siteUrl}/agendamento/${appointment.manageToken}`);
    messageParts.push('');
  });

  if (params.notes && params.notes.trim()) {
    messageParts.push(`📝 Observações: ${params.notes}`, '');
  }

  const total = knownPrices.reduce((sum, price) => sum + price, 0);
  messageParts.push(`💰 Total: ${knownPrices.length > 0 ? formatPriceBRL(total) : 'Sob consulta'}`);
  messageParts.push('', DEPOSIT_INFO_MESSAGE);

  const message = messageParts.join('\n');
  return `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`;
}

interface BuildGiftWhatsAppUrlParams {
  buyerName: string;
  buyerPhone: string;
  giftedName: string;
  serviceName: string;
  notes?: string;
}

/**
 * Build WhatsApp message/URL for a "presentear alguém" request. Nunca cria um
 * agendamento — só monta a mensagem para Camila combinar e agendar
 * manualmente após falar com quem está comprando o presente.
 */
export function buildGiftWhatsAppUrl(params: BuildGiftWhatsAppUrlParams): string {
  const whatsappNumber = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? '5512988578076';

  const messageParts: string[] = [
    '🎁 Quero presentear alguém',
    '',
    `👤 Comprador(a): ${params.buyerName}`,
    `📱 Telefone: ${params.buyerPhone}`,
    `🎀 Presente para: ${params.giftedName}`,
    `📌 Serviço desejado: ${params.serviceName}`,
  ];

  if (params.notes && params.notes.trim()) {
    messageParts.push(`📝 Observações: ${params.notes}`);
  }

  messageParts.push('', 'Podemos combinar os detalhes e o agendamento por aqui?');

  const message = messageParts.join('\n');
  return `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`;
}

/**
 * Build WhatsApp message for customer confirmation
 * Simpler message than the one sent to Camila
 */
export function buildCustomerConfirmationMessage(params: {
  serviceName: string;
  startTime: string;
  location: 'clinic' | 'home_spa';
  manageToken: string;
  siteUrl?: string;
}): string {
  const siteUrl = params.siteUrl || process.env.NEXT_PUBLIC_SITE_URL || 'https://camilasouza.com.br';
  const manageUrl = `${siteUrl}/agendamento/${params.manageToken}`;

  const messageParts: string[] = [
    'Olá! ✨',
    '',
    'Seu agendamento foi recebido!',
    `Serviço: ${params.serviceName}`,
    `Data: ${formatDateTimePtBR(params.startTime)}`,
    `Local: ${params.location === 'clinic' ? 'Clínica' : 'Home Spa'}`,
    '',
    `Você pode gerenciar seu agendamento aqui: ${manageUrl}`,
    '',
    'Camila confirmará em breve. Aguarde! 💚',
  ];

  return messageParts.join('\n');
}

/**
 * Build WhatsApp cancellation message
 */
export function buildCancellationMessage(params: {
  serviceName: string;
  startTime: string;
  customerName: string;
  whatsappNumber?: string;
}): string {
  const messageParts: string[] = [
    '❌ Agendamento Cancelado',
    '',
    `Cliente: ${params.customerName}`,
    `Serviço: ${params.serviceName}`,
    `Data: ${formatDateTimePtBR(params.startTime)}`,
    '',
    `Contato: ${params.whatsappNumber || 'N/A'}`,
  ];

  return messageParts.join('\n');
}
