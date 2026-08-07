import { bookingDataSchema } from '@/lib/validations/booking';

/**
 * `bookingDataSchema` é o que a server action valida — precisa ser tão
 * estrito quanto `bookingFormSchema` (client), senão quem fala direto com a
 * action contorna as regras do form.
 */
describe('bookingDataSchema (server-side) has the same strictness as the client form schema', () => {
  const futureDate = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();
  const validServiceId = '550e8400-e29b-41d4-a716-446655440000';

  const validData = {
    service_id: validServiceId,
    location: 'clinic' as const,
    starts_at: futureDate,
    customer_name: 'João Silva',
    customer_phone: '5512988578076',
    customer_email: 'joao@example.com',
    notes: 'Primeira sessão',
  };

  it('accepts valid input', () => {
    expect(() => bookingDataSchema.parse(validData)).not.toThrow();
  });

  it('accepts an optional user_id not present in the form schema', () => {
    const data = { ...validData, user_id: validServiceId };
    expect(() => bookingDataSchema.parse(data)).not.toThrow();
  });

  it('rejects an invalid email (form schema already did; server schema did not before this fix)', () => {
    const data = { ...validData, customer_email: 'not-an-email' };
    expect(() => bookingDataSchema.parse(data)).toThrow();
  });

  it('rejects a name over 100 characters', () => {
    const data = { ...validData, customer_name: 'a'.repeat(101) };
    expect(() => bookingDataSchema.parse(data)).toThrow();
  });

  it('rejects notes over 500 characters', () => {
    const data = { ...validData, notes: 'a'.repeat(501) };
    expect(() => bookingDataSchema.parse(data)).toThrow();
  });

  it('rejects a phone that does not match the Brazilian phone format', () => {
    const data = { ...validData, customer_phone: '123' };
    expect(() => bookingDataSchema.parse(data)).toThrow();
  });

  it('rejects a past starts_at', () => {
    const data = { ...validData, starts_at: new Date(Date.now() - 1000).toISOString() };
    expect(() => bookingDataSchema.parse(data)).toThrow();
  });

  it('rejects home_spa without an address', () => {
    const data = { ...validData, location: 'home_spa' as const, address: null };
    expect(() => bookingDataSchema.parse(data)).toThrow();
  });
});
