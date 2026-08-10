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
 * Campos compartilhados entre o schema do form (client) e o schema da
 * server action (`bookingDataSchema`, abaixo) — um cliente que fale direto
 * com a action, contornando o form React, tem que passar pelas mesmas
 * regras (nome/telefone/e-mail/notes), não só pelo formato solto de antes.
 */
const bookingBaseSchema = z.object({
  service_id: z.string().uuid('Serviço inválido'),
  location: z.enum(['clinic', 'home_spa']),
  address: homeSpaPlanSchema.nullable().optional(),
  starts_at: z.string().datetime({ offset: true, message: 'Data/hora deve ser um datetime válido' }),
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
});

/**
 * If location is home_spa, address must be provided; starts_at must be in
 * the future. Aplicadas separadamente em cada schema (em vez de um helper
 * genérico) porque o zod v4 não infere bem `.refine()` através de um tipo
 * genérico de `ZodObject` — duplicar dois refines pequenos é mais simples
 * e mais seguro em tipos do que forçar essa abstração.
 */
function refineHomeSpaAddress<T extends { location: 'clinic' | 'home_spa'; address?: unknown }>(
  data: T
) {
  if (data.location === 'home_spa') {
    return data.address !== null && data.address !== undefined;
  }
  return true;
}

function refineFutureStartsAt<T extends { starts_at: string }>(data: T) {
  return new Date(data.starts_at) > new Date();
}

/**
 * Booking form schema - used for client-side validation and type safety
 */
export const bookingFormSchema = bookingBaseSchema
  .refine(refineHomeSpaAddress, {
    message: 'Endereço é obrigatório para Home Spa',
    path: ['address'],
  })
  .refine(refineFutureStartsAt, {
    message: 'Data/hora deve ser no futuro',
    path: ['starts_at'],
  });

export type BookingFormData = z.infer<typeof bookingFormSchema>;

/**
 * Schema usado na server action (`createBookingAction`). Mesmas regras de
 * `bookingFormSchema` — nome, telefone, e-mail, notes, data futura — porque
 * a action é um endpoint POST invocável direto, sem passar pelo form React;
 * a única diferença é o campo `user_id`, que o form nunca envia.
 */
export const bookingDataSchema = bookingBaseSchema
  .extend({ user_id: z.string().uuid().optional() })
  .refine(refineHomeSpaAddress, {
    message: 'Endereço é obrigatório para Home Spa',
    path: ['address'],
  })
  .refine(refineFutureStartsAt, {
    message: 'Data/hora deve ser no futuro',
    path: ['starts_at'],
  });

export type BookingData = z.infer<typeof bookingDataSchema>;
