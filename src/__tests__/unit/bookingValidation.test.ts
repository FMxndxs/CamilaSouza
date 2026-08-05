import { bookingFormSchema } from '@/lib/validations/booking';
import type { BookingFormData } from '@/lib/validations/booking';

describe('bookingValidation', () => {
  const futureDate = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();
  // Valid UUID v4 format
  const validServiceId = '550e8400-e29b-41d4-a716-446655440000';

  const validData: BookingFormData = {
    service_id: validServiceId,
    location: 'clinic',
    starts_at: futureDate,
    customer_name: 'João Silva',
    customer_phone: '5512988578076',
    customer_email: 'joao@example.com',
    notes: 'Primeira sessão',
    address: null,
  };

  describe('valid inputs', () => {
    it('accepts valid clinic booking with all fields', () => {
      expect(() => bookingFormSchema.parse(validData)).not.toThrow();
    });

    it('accepts valid clinic booking without email', () => {
      const data = { ...validData, customer_email: undefined };
      expect(() => bookingFormSchema.parse(data)).not.toThrow();
    });

    it('accepts valid clinic booking without notes', () => {
      const data = { ...validData, notes: undefined };
      expect(() => bookingFormSchema.parse(data)).not.toThrow();
    });

    it('accepts valid home_spa booking with address', () => {
      const data: BookingFormData = {
        ...validData,
        location: 'home_spa',
        address: {
          street: 'Rua Test',
          number: '123',
          neighborhood: 'Centro',
          city: 'São José dos Campos',
        },
      };
      expect(() => bookingFormSchema.parse(data)).not.toThrow();
    });

    it('accepts phone with various formats', () => {
      const formats = [
        '5512988578076',
        '(12) 98857-8076',
        '12 98857-8076',
        '12 3312-1234', // landline
      ];

      formats.forEach((phone) => {
        const data = { ...validData, customer_phone: phone };
        expect(() => bookingFormSchema.parse(data)).not.toThrow();
      });
    });

    it('accepts valid email', () => {
      const data = { ...validData, customer_email: 'test@example.com' };
      expect(() => bookingFormSchema.parse(data)).not.toThrow();
    });

    it('accepts empty string for optional fields', () => {
      const data = {
        ...validData,
        customer_email: '',
        notes: '',
      };
      expect(() => bookingFormSchema.parse(data)).not.toThrow();
    });
  });

  describe('invalid inputs - service_id', () => {
    it('rejects invalid UUID', () => {
      const data = { ...validData, service_id: 'not-a-uuid' };
      expect(() => bookingFormSchema.parse(data)).toThrow();
    });

    it('rejects missing service_id', () => {
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      const { service_id, ...data } = validData;
      // service_id is required, so omitting it should throw
      expect(() => bookingFormSchema.parse(data as unknown as BookingFormData)).toThrow();
    });
  });

  describe('invalid inputs - location', () => {
    it('rejects invalid location', () => {
      const data = { ...validData, location: 'somewhere' as unknown as 'clinic' | 'home_spa' };
      expect(() => bookingFormSchema.parse(data)).toThrow();
    });

    it('rejects missing location', () => {
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      const { location, ...data } = validData;
      // location is required, so omitting it should throw
      expect(() => bookingFormSchema.parse(data as unknown as BookingFormData)).toThrow();
    });
  });

  describe('invalid inputs - address requirement for home_spa', () => {
    it('rejects home_spa without address', () => {
      const data: BookingFormData = {
        ...validData,
        location: 'home_spa',
        address: null,
      };
      expect(() => bookingFormSchema.parse(data)).toThrow();
    });

    it('rejects home_spa with incomplete address (missing street)', () => {
      const data = {
        ...validData,
        location: 'home_spa',
        address: {
          number: '123',
          neighborhood: 'Centro',
          city: 'São José dos Campos',
        },
      };
      expect(() => bookingFormSchema.parse(data)).toThrow();
    });

    it('rejects home_spa with incomplete address (missing number)', () => {
      const data = {
        ...validData,
        location: 'home_spa',
        address: {
          street: 'Rua Test',
          neighborhood: 'Centro',
          city: 'São José dos Campos',
        },
      };
      expect(() => bookingFormSchema.parse(data)).toThrow();
    });

    it('rejects home_spa with incomplete address (missing neighborhood)', () => {
      const data = {
        ...validData,
        location: 'home_spa',
        address: {
          street: 'Rua Test',
          number: '123',
          city: 'São José dos Campos',
        },
      };
      expect(() => bookingFormSchema.parse(data)).toThrow();
    });

    it('rejects home_spa with incomplete address (missing city)', () => {
      const data = {
        ...validData,
        location: 'home_spa',
        address: {
          street: 'Rua Test',
          number: '123',
          neighborhood: 'Centro',
        },
      };
      expect(() => bookingFormSchema.parse(data)).toThrow();
    });
  });

  describe('invalid inputs - datetime', () => {
    it('rejects past datetime', () => {
      const pastDate = new Date(Date.now() - 1000).toISOString();
      const data = { ...validData, starts_at: pastDate };
      expect(() => bookingFormSchema.parse(data)).toThrow();
    });

    it('rejects invalid datetime format', () => {
      const data = { ...validData, starts_at: '2024-01-01' };
      expect(() => bookingFormSchema.parse(data)).toThrow();
    });

    it('rejects missing datetime', () => {
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      const { starts_at, ...data } = validData;
      // starts_at is required, so omitting it should throw
      expect(() => bookingFormSchema.parse(data as unknown as BookingFormData)).toThrow();
    });
  });

  describe('invalid inputs - customer name', () => {
    it('rejects name with less than 2 characters', () => {
      const data = { ...validData, customer_name: 'J' };
      expect(() => bookingFormSchema.parse(data)).toThrow();
    });

    it('rejects empty name', () => {
      const data = { ...validData, customer_name: '' };
      expect(() => bookingFormSchema.parse(data)).toThrow();
    });

    it('rejects very long name', () => {
      const data = { ...validData, customer_name: 'a'.repeat(101) };
      expect(() => bookingFormSchema.parse(data)).toThrow();
    });
  });

  describe('invalid inputs - phone', () => {
    it('rejects invalid phone format', () => {
      const data = { ...validData, customer_phone: '123' };
      expect(() => bookingFormSchema.parse(data)).toThrow();
    });

    it('rejects missing phone', () => {
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      const { customer_phone, ...data } = validData;
      // customer_phone is required, so omitting it should throw
      expect(() => bookingFormSchema.parse(data as unknown as BookingFormData)).toThrow();
    });
  });

  describe('invalid inputs - email', () => {
    it('rejects invalid email format', () => {
      const data = { ...validData, customer_email: 'not-an-email' };
      expect(() => bookingFormSchema.parse(data)).toThrow();
    });

    it('accepts optional email (undefined)', () => {
      const data = { ...validData, customer_email: undefined };
      expect(() => bookingFormSchema.parse(data)).not.toThrow();
    });
  });

  describe('invalid inputs - notes', () => {
    it('rejects notes exceeding 500 characters', () => {
      const data = { ...validData, notes: 'a'.repeat(501) };
      expect(() => bookingFormSchema.parse(data)).toThrow();
    });

    it('accepts notes with exactly 500 characters', () => {
      const data = { ...validData, notes: 'a'.repeat(500) };
      expect(() => bookingFormSchema.parse(data)).not.toThrow();
    });
  });
});
