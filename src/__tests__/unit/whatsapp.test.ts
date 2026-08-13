import {
  buildBookingWhatsAppUrl,
  buildCustomerConfirmationMessage,
  buildCancellationMessage,
  buildMultiBookingWhatsAppUrl,
} from '@/lib/utils/whatsapp';

describe('whatsapp', () => {
  const mockParams = {
    serviceName: 'Drenagem Linfática',
    location: 'clinic' as const,
    startTime: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
    customerName: 'João Silva',
    customerPhone: '5512988578076',
    notes: 'Primeira vez',
    manageToken: '550e8400-e29b-41d4-a716-446655440000',
  };

  describe('buildBookingWhatsAppUrl', () => {
    it('builds valid WhatsApp URL', () => {
      const url = buildBookingWhatsAppUrl(mockParams);
      expect(url).toContain('https://wa.me/');
      expect(url).toContain(encodeURIComponent('🗓️ Novo Agendamento'));
    });

    it('includes service name in message', () => {
      const url = buildBookingWhatsAppUrl(mockParams);
      expect(url).toContain(encodeURIComponent('Drenagem Linfática'));
    });

    it('includes customer name in message', () => {
      const url = buildBookingWhatsAppUrl(mockParams);
      expect(url).toContain(encodeURIComponent('João Silva'));
    });

    it('includes customer phone in message', () => {
      const url = buildBookingWhatsAppUrl(mockParams);
      expect(url).toContain(encodeURIComponent('5512988578076'));
    });

    it('includes clinic location marker when location is clinic', () => {
      const url = buildBookingWhatsAppUrl(mockParams);
      expect(url).toContain(encodeURIComponent('🏥 Clínica'));
    });

    it('includes home spa location marker when location is home_spa', () => {
      const url = buildBookingWhatsAppUrl({
        ...mockParams,
        location: 'home_spa',
        address: {
          street: 'Rua Test',
          number: '123',
          neighborhood: 'Centro',
          city: 'São José dos Campos',
        },
      });
      expect(url).toContain(encodeURIComponent('🏡 Home Spa'));
    });

    it('includes address when location is home_spa', () => {
      const url = buildBookingWhatsAppUrl({
        ...mockParams,
        location: 'home_spa',
        address: {
          street: 'Rua Test',
          number: '123',
          neighborhood: 'Centro',
          city: 'São José dos Campos',
        },
      });
      expect(url).toContain(encodeURIComponent('Rua Test, 123, Centro, São José dos Campos'));
    });

    it('includes notes when provided', () => {
      const url = buildBookingWhatsAppUrl(mockParams);
      expect(url).toContain(encodeURIComponent('Primeira vez'));
    });

    it('includes management token link', () => {
      const url = buildBookingWhatsAppUrl(mockParams);
      expect(url).toContain(encodeURIComponent('agendamento/550e8400-e29b-41d4-a716-446655440000'));
    });

    it('uses NEXT_PUBLIC_WHATSAPP_NUMBER env var if set', () => {
      process.env.NEXT_PUBLIC_WHATSAPP_NUMBER = '5599999999999';
      const url = buildBookingWhatsAppUrl(mockParams);
      expect(url).toContain('wa.me/5599999999999');
      delete process.env.NEXT_PUBLIC_WHATSAPP_NUMBER;
    });

    it('uses default whatsapp number if not set', () => {
      const url = buildBookingWhatsAppUrl(mockParams);
      expect(url).toContain('wa.me/5512988578076');
    });

    it('includes the formatted price when provided', () => {
      const url = buildBookingWhatsAppUrl({ ...mockParams, price: 150 });
      expect(url).toContain(encodeURIComponent('R$ 150,00'));
    });

    it('always includes the Pix payment instruction', () => {
      const url = buildBookingWhatsAppUrl(mockParams);
      expect(url).toContain(encodeURIComponent('Pix'));
    });

    it('omits the price line when price is not provided', () => {
      const url = buildBookingWhatsAppUrl(mockParams);
      expect(url).not.toContain(encodeURIComponent('💰 Valor'));
    });
  });

  describe('buildMultiBookingWhatsAppUrl', () => {
    const multiParams = {
      appointments: [
        {
          serviceName: 'Drenagem Linfática',
          location: 'clinic' as const,
          startTime: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
          price: 150,
          manageToken: '550e8400-e29b-41d4-a716-446655440000',
        },
        {
          serviceName: 'Limpeza de pele',
          location: 'clinic' as const,
          startTime: new Date(Date.now() + 48 * 60 * 60 * 1000).toISOString(),
          price: 120,
          manageToken: '660e8400-e29b-41d4-a716-446655440000',
        },
      ],
      customerName: 'João Silva',
      customerPhone: '5512988578076',
    };

    it('includes the name of every appointment in the message', () => {
      const url = buildMultiBookingWhatsAppUrl(multiParams);
      expect(url).toContain(encodeURIComponent('Drenagem Linfática'));
      expect(url).toContain(encodeURIComponent('Limpeza de pele'));
    });

    it('includes a manage link for every appointment, not just the first', () => {
      const url = buildMultiBookingWhatsAppUrl(multiParams);
      expect(url).toContain(encodeURIComponent('agendamento/550e8400-e29b-41d4-a716-446655440000'));
      expect(url).toContain(encodeURIComponent('agendamento/660e8400-e29b-41d4-a716-446655440000'));
    });

    it('includes the sum of all known prices as the total', () => {
      const url = buildMultiBookingWhatsAppUrl(multiParams);
      expect(url).toContain(encodeURIComponent('R$ 270,00'));
    });

    it('shows "Sob consulta" as the total when no appointment has a known price', () => {
      const url = buildMultiBookingWhatsAppUrl({
        ...multiParams,
        appointments: multiParams.appointments.map((a) => ({ ...a, price: null })),
      });
      expect(url).toContain(encodeURIComponent('Sob consulta'));
    });

    it('always includes the Pix payment instruction', () => {
      const url = buildMultiBookingWhatsAppUrl(multiParams);
      expect(url).toContain(encodeURIComponent('Pix'));
    });
  });

  describe('buildCustomerConfirmationMessage', () => {
    it('returns a string with greeting', () => {
      const message = buildCustomerConfirmationMessage({
        serviceName: 'Massage',
        startTime: mockParams.startTime,
        location: 'clinic',
        manageToken: mockParams.manageToken,
      });
      expect(message).toContain('Olá!');
      expect(message).toContain('✨');
    });

    it('includes service name', () => {
      const message = buildCustomerConfirmationMessage({
        serviceName: 'Miracle Touch',
        startTime: mockParams.startTime,
        location: 'clinic',
        manageToken: mockParams.manageToken,
      });
      expect(message).toContain('Miracle Touch');
    });

    it('includes location information', () => {
      const message = buildCustomerConfirmationMessage({
        serviceName: 'Test Service',
        startTime: mockParams.startTime,
        location: 'clinic',
        manageToken: mockParams.manageToken,
      });
      expect(message).toContain('Clínica');
    });

    it('includes management link', () => {
      const message = buildCustomerConfirmationMessage({
        serviceName: 'Test Service',
        startTime: mockParams.startTime,
        location: 'clinic',
        manageToken: mockParams.manageToken,
      });
      expect(message).toContain('agendamento/550e8400-e29b-41d4-a716-446655440000');
    });
  });

  describe('buildCancellationMessage', () => {
    it('returns a string with cancellation header', () => {
      const message = buildCancellationMessage({
        serviceName: 'Test Service',
        startTime: mockParams.startTime,
        customerName: 'John Doe',
      });
      expect(message).toContain('❌ Agendamento Cancelado');
    });

    it('includes customer name', () => {
      const message = buildCancellationMessage({
        serviceName: 'Test Service',
        startTime: mockParams.startTime,
        customerName: 'Maria Santos',
      });
      expect(message).toContain('Maria Santos');
    });

    it('includes service name', () => {
      const message = buildCancellationMessage({
        serviceName: 'Drenagem Especial',
        startTime: mockParams.startTime,
        customerName: 'John Doe',
      });
      expect(message).toContain('Drenagem Especial');
    });

    it('includes WhatsApp number if provided', () => {
      const message = buildCancellationMessage({
        serviceName: 'Test Service',
        startTime: mockParams.startTime,
        customerName: 'John Doe',
        whatsappNumber: '5512999999999',
      });
      expect(message).toContain('5512999999999');
    });
  });
});
