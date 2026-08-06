import { z } from 'zod';

/**
 * Home Spa address schema - required when location is 'home_spa'
 */
const homeSpaPlanSchema = z.object({
  street: z.string().min(1, 'Rua é obrigatória'),
  number: z.string().min(1, 'Número é obrigatório'),
  neighborhood: z.string().min(1, 'Bairro é obrigatório'),
  city: z.string().min(1, 'Cidade é obrigatória'),
  notes: z.string().optional(),
});

/**
 * Brazilian phone number validation (mobile or landline)
 * Accepts formats like: 12988578076, (12) 98857-8076, 12 98857-8076, etc.
 */
const brazilianPhoneRegex = /^(?:\+55)?(?:\(?\d{2}\)?)?(?:\s?9?)?\d{4}-?\d{4}$/;

const phoneSchema = z
  .string()
  .min(10, 'Telefone inválido')
  .refine(
    (val) => brazilianPhoneRegex.test(val.replace(/\D/g, '').replace(/^55/, '')),
    'Telefone deve ser um número válido de celular ou telefone'
  );

/**
 * Email validation - optional, but must be valid if provided
 */
const emailSchema = z.string().email('E-mail inválido').optional().or(z.literal(''));

/**
 * Booking form schema - used for client-side validation and type safety
 */
export const bookingFormSchema = z
  .object({
    service_id: z.string().uuid('Serviço inválido'),
    location: z.enum(['clinic', 'home_spa']),
    address: homeSpaPlanSchema.nullable().optional(),
    starts_at: z.string().datetime('Data/hora deve ser um datetime válido'),
    customer_name: z
      .string()
      .min(2, 'Nome deve ter pelo menos 2 caracteres')
      .max(100, 'Nome muito longo'),
    customer_phone: phoneSchema,
    customer_email: emailSchema,
    notes: z
      .string()
      .max(500, 'Observações não devem exceder 500 caracteres')
      .optional()
      .or(z.literal('')),
  })
  .refine(
    (data) => {
      // If location is home_spa, address must be provided
      if (data.location === 'home_spa') {
        return data.address !== null && data.address !== undefined;
      }
      return true;
    },
    {
      message: 'Endereço é obrigatório para Home Spa',
      path: ['address'],
    }
  )
  .refine(
    (data) => {
      // starts_at must be in the future
      const startsAt = new Date(data.starts_at);
      const now = new Date();
      return startsAt > now;
    },
    {
      message: 'Data/hora deve ser no futuro',
      path: ['starts_at'],
    }
  );

export type BookingFormData = z.infer<typeof bookingFormSchema>;

/**
 * Simpler validation for internal use (already validated by client)
 */
export const bookingDataSchema = z.object({
  service_id: z.string().uuid(),
  starts_at: z.string().datetime(),
  customer_name: z.string(),
  customer_phone: z.string(),
  customer_email: z.string().optional(),
  notes: z.string().optional(),
  location: z.enum(['clinic', 'home_spa']),
  address: homeSpaPlanSchema.nullable().optional(),
  user_id: z.string().uuid().optional(),
});

export type BookingData = z.infer<typeof bookingDataSchema>;
