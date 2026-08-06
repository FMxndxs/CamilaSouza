import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { AgendarFlow } from '@/components/booking/AgendarFlow'
import type { Service } from '@/types/domain'

const mockGetSlots = jest.fn()
const mockCreateBooking = jest.fn()

jest.mock('@/app/actions/bookings', () => ({
  getAvailableSlotsAction: (...args: unknown[]) => mockGetSlots(...args),
  createBookingAction: (...args: unknown[]) => mockCreateBooking(...args),
}))

const mockBuildWhatsAppUrl = jest.fn((..._args: unknown[]) => 'https://wa.me/5511999999999?text=teste')

jest.mock('@/lib/utils/whatsapp', () => ({
  buildBookingWhatsAppUrl: (...args: unknown[]) => mockBuildWhatsAppUrl(...args),
}))

let mockAuth: {
  user: { id: string; email?: string } | null
  profile: { first_name: string; last_name: string; phone: string; address: unknown } | null
}

jest.mock('@/hooks/useAuth', () => ({
  useAuth: () => mockAuth,
}))

const services: Service[] = [
  {
    id: '550e8400-e29b-41d4-a716-446655440000',
    name: 'Drenagem Linfática',
    slug: 'drenagem-linfatica',
    description: null,
    duration_min: 60,
    price_from: 150,
    allows_home_spa: false,
    indications: null,
    contraindications: null,
    is_active: true,
    sort_order: 1,
    created_at: '2026-01-01',
  },
]

const homeSpaServices: Service[] = [
  { ...services[0], allows_home_spa: true },
]

const futureSlot = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString()

async function goToStep4() {
  fireEvent.click(screen.getByText('Drenagem Linfática'))
  fireEvent.click(screen.getByText(/próximo/i))
  fireEvent.click(screen.getByRole('button', { name: /clínica/i }))
  fireEvent.click(screen.getByText(/próximo/i))
  await waitFor(() => screen.getByText(/escolha uma data e hora/i))
  fireEvent.click(screen.getAllByRole('button').find((b) => b.textContent?.match(/\d{2}\/\d{2}/))!)
  fireEvent.click(screen.getByText(/próximo/i))
}

describe('AgendarFlow', () => {
  const originalEnv = process.env

  beforeEach(() => {
    jest.clearAllMocks()
    process.env = {
      ...originalEnv,
      NEXT_PUBLIC_SUPABASE_URL: 'https://example.supabase.co',
      NEXT_PUBLIC_SUPABASE_ANON_KEY: 'anon-key',
    }
    mockGetSlots.mockResolvedValue([{ slot_start: futureSlot, slot_end: futureSlot }])
    mockCreateBooking.mockResolvedValue({ success: true, token: 'abc-123' })
    mockAuth = { user: null, profile: null }
  })

  afterEach(() => {
    process.env = originalEnv
  })

  it('leaves the customer-data fields empty for a guest', async () => {
    render(<AgendarFlow services={services} />)
    await goToStep4()
    await waitFor(() => screen.getByPlaceholderText('Seu nome completo'))
    expect(screen.getByPlaceholderText('Seu nome completo')).toHaveValue('')
    expect(screen.getByPlaceholderText('Seu telefone (WhatsApp)')).toHaveValue('')
  })

  it('prefills the customer-data fields for a logged-in customer with a profile', async () => {
    mockAuth = {
      user: { id: 'u1', email: 'ana@example.com' },
      profile: { first_name: 'Ana', last_name: 'Silva', phone: '(11) 98765-4321', address: null },
    }
    render(<AgendarFlow services={services} />)
    await goToStep4()
    await waitFor(() => screen.getByPlaceholderText('Seu nome completo'))
    expect(screen.getByPlaceholderText('Seu nome completo')).toHaveValue('Ana Silva')
    expect(screen.getByPlaceholderText('Seu telefone (WhatsApp)')).toHaveValue('(11) 98765-4321')
    expect(screen.getByPlaceholderText('Seu e-mail (opcional)')).toHaveValue('ana@example.com')
  })

  it('sends user_id on the created booking when logged in', async () => {
    mockAuth = {
      user: { id: 'u1', email: 'ana@example.com' },
      profile: { first_name: 'Ana', last_name: 'Silva', phone: '(11) 98765-4321', address: null },
    }
    render(<AgendarFlow services={services} />)
    await goToStep4()
    await waitFor(() => screen.getByPlaceholderText('Seu nome completo'))
    fireEvent.click(screen.getByText(/confirmar agendamento/i))

    await waitFor(() => expect(mockCreateBooking).toHaveBeenCalled())
    expect(mockCreateBooking.mock.calls[0][0]).toMatchObject({ user_id: 'u1' })
  })

  it('shows the formatted price and the payment-pending notice at step 4', async () => {
    render(<AgendarFlow services={services} />)
    await goToStep4()
    await waitFor(() => screen.getByPlaceholderText('Seu nome completo'))
    expect(screen.getByText(/r\$\s*150,00/i)).toBeInTheDocument()
    expect(screen.getByText(/aguardando confirmação de pagamento/i)).toBeInTheDocument()
  })

  it('shows "sob consulta" when the service has no price', async () => {
    const servicesWithoutPrice = [{ ...services[0], price_from: null }]
    render(<AgendarFlow services={servicesWithoutPrice} />)
    await goToStep4()
    await waitFor(() => screen.getByPlaceholderText('Seu nome completo'))
    expect(screen.getByText(/sob consulta/i)).toBeInTheDocument()
  })

  it('passes the service price through to the WhatsApp message', async () => {
    render(<AgendarFlow services={services} />)
    await goToStep4()
    await waitFor(() => screen.getByPlaceholderText('Seu nome completo'))
    fireEvent.change(screen.getByPlaceholderText('Seu nome completo'), { target: { value: 'Ana Silva' } })
    fireEvent.change(screen.getByPlaceholderText('Seu telefone (WhatsApp)'), { target: { value: '11987654321' } })
    fireEvent.click(screen.getByText(/confirmar agendamento/i))

    await waitFor(() => expect(mockBuildWhatsAppUrl).toHaveBeenCalled())
    expect(mockBuildWhatsAppUrl.mock.calls[0][0]).toMatchObject({ price: 150 })
  })

  it('shows no warning when the Home Spa city is within the service area', () => {
    render(<AgendarFlow services={homeSpaServices} />)
    fireEvent.click(screen.getByText('Drenagem Linfática'))
    fireEvent.click(screen.getByText(/próximo/i))
    fireEvent.click(screen.getByRole('button', { name: /home spa/i }))
    fireEvent.change(screen.getByPlaceholderText('Cidade'), { target: { value: 'São José dos Campos' } })
    expect(screen.queryByText(/pode ficar fora da área/i)).not.toBeInTheDocument()
  })

  it('warns but does not block when the Home Spa city is outside the service area', () => {
    render(<AgendarFlow services={homeSpaServices} />)
    fireEvent.click(screen.getByText('Drenagem Linfática'))
    fireEvent.click(screen.getByText(/próximo/i))
    fireEvent.click(screen.getByRole('button', { name: /home spa/i }))
    fireEvent.change(screen.getByPlaceholderText('Cidade'), { target: { value: 'Rio de Janeiro' } })
    expect(screen.getByText(/pode ficar fora da área/i)).toBeInTheDocument()
    // "Próximo" continues to be enabled — the warning does not block progress
    expect(screen.getByText(/próximo/i)).not.toBeDisabled()
  })
})
