import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { AgendarFlow } from '@/components/booking/AgendarFlow'
import type { Service } from '@/types/domain'

const mockGetSlots = jest.fn()
const mockCreateBookings = jest.fn()

jest.mock('@/app/actions/bookings', () => ({
  getAvailableSlotsAction: (...args: unknown[]) => mockGetSlots(...args),
  createBookingsAction: (...args: unknown[]) => mockCreateBookings(...args),
}))

const mockBuildMultiWhatsAppUrl = jest.fn((..._args: unknown[]) => 'https://wa.me/5511999999999?text=teste')

jest.mock('@/lib/utils/whatsapp', () => ({
  buildMultiBookingWhatsAppUrl: (...args: unknown[]) => mockBuildMultiWhatsAppUrl(...args),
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
  {
    id: '660e8400-e29b-41d4-a716-446655440000',
    name: 'Limpeza de pele',
    slug: 'limpeza-de-pele',
    description: null,
    duration_min: 60,
    price_from: 120,
    allows_home_spa: false,
    indications: null,
    contraindications: null,
    is_active: true,
    sort_order: 9,
    created_at: '2026-01-01',
  },
]

const homeSpaServices: Service[] = [
  { ...services[0], allows_home_spa: true },
]

const futureSlot = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString()
const futureSlotEnd = new Date(Date.now() + 24 * 60 * 60 * 1000 + 60 * 60 * 1000).toISOString()
const futureSlot2 = new Date(Date.now() + 26 * 60 * 60 * 1000).toISOString()
const futureSlot2End = new Date(Date.now() + 26 * 60 * 60 * 1000 + 60 * 60 * 1000).toISOString()

/** Passos 1→3: seleciona o primeiro serviço, clínica, e o primeiro horário — empurra para o carrinho e chega no passo 4 (revisão). */
async function addFirstServiceToCart() {
  fireEvent.click(screen.getByText('Drenagem Linfática'))
  fireEvent.click(screen.getByText(/próximo/i))
  fireEvent.click(screen.getByRole('button', { name: /clínica/i }))
  fireEvent.click(screen.getByText(/próximo/i))
  await waitFor(() => screen.getByText(/escolha uma data e hora/i))
  fireEvent.click(screen.getAllByRole('button').find((b) => b.textContent?.match(/\d{2}\/\d{2}/))!)
  fireEvent.click(screen.getByText(/próximo/i))
  await waitFor(() => screen.getByText(/revise seus atendimentos/i))
}

/** Chega no passo 5 (dados de contato) com um único atendimento no carrinho. */
async function goToContactStep() {
  await addFirstServiceToCart()
  fireEvent.click(screen.getByText(/continuar/i))
  await waitFor(() => screen.getByPlaceholderText('Seu nome completo'))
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
    // Duas opções por padrão: mesmo com um item já no carrinho colidindo com a
    // primeira, a segunda continua disponível para os testes de múltiplos itens.
    mockGetSlots.mockResolvedValue([
      { slot_start: futureSlot, slot_end: futureSlotEnd },
      { slot_start: futureSlot2, slot_end: futureSlot2End },
    ])
    mockCreateBookings.mockResolvedValue({
      success: true,
      results: [
        {
          token: 'abc-123',
          service_id: services[0].id,
          service_name: services[0].name,
          starts_at: futureSlot,
          location: 'clinic',
        },
      ],
      errors: [],
    })
    mockAuth = { user: null, profile: null }
  })

  afterEach(() => {
    process.env = originalEnv
  })

  it('shows duration and formatted price on the step-1 service card', () => {
    render(<AgendarFlow services={[services[0]]} />)
    expect(screen.getByText(/60 min/i)).toBeInTheDocument()
    expect(screen.getByText(/r\$\s*150,00/i)).toBeInTheDocument()
  })

  it('shows "sob consulta" on the step-1 card when the service has no price', () => {
    const servicesWithoutPrice = [{ ...services[0], price_from: null }]
    render(<AgendarFlow services={servicesWithoutPrice} />)
    expect(screen.getByText(/sob consulta/i)).toBeInTheDocument()
  })

  it('leaves the customer-data fields empty for a guest', async () => {
    render(<AgendarFlow services={services} />)
    await goToContactStep()
    expect(screen.getByPlaceholderText('Seu nome completo')).toHaveValue('')
    expect(screen.getByPlaceholderText('Seu telefone (WhatsApp)')).toHaveValue('')
  })

  it('prefills the customer-data fields for a logged-in customer with a profile', async () => {
    mockAuth = {
      user: { id: 'u1', email: 'ana@example.com' },
      profile: { first_name: 'Ana', last_name: 'Silva', phone: '(11) 98765-4321', address: null },
    }
    render(<AgendarFlow services={services} />)
    await goToContactStep()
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
    await goToContactStep()
    fireEvent.click(screen.getByText(/confirmar agendamento/i))

    await waitFor(() => expect(mockCreateBookings).toHaveBeenCalled())
    expect(mockCreateBookings.mock.calls[0][0]).toMatchObject({ user_id: 'u1' })
  })

  it('shows the review step with the appointment and its price, plus the payment-pending notice', async () => {
    render(<AgendarFlow services={[services[0]]} />)
    await addFirstServiceToCart()
    // O preço aparece duas vezes na revisão: no item e no total (um único item conhecido).
    expect(screen.getAllByText(/r\$\s*150,00/i).length).toBeGreaterThanOrEqual(1)

    fireEvent.click(screen.getByText(/continuar/i))
    await waitFor(() => screen.getByPlaceholderText('Seu nome completo'))
    expect(screen.getByText(/aguardando confirmação de pagamento/i)).toBeInTheDocument()
  })

  it('shows "sob consulta" as the cart total when the service has no price', async () => {
    const servicesWithoutPrice = [{ ...services[0], price_from: null }]
    render(<AgendarFlow services={servicesWithoutPrice} />)
    await addFirstServiceToCart()
    expect(screen.getAllByText(/sob consulta/i).length).toBeGreaterThanOrEqual(1)
  })

  it('passes the service price through to the WhatsApp message', async () => {
    render(<AgendarFlow services={services} />)
    await goToContactStep()
    fireEvent.change(screen.getByPlaceholderText('Seu nome completo'), { target: { value: 'Ana Silva' } })
    fireEvent.change(screen.getByPlaceholderText('Seu telefone (WhatsApp)'), { target: { value: '11987654321' } })
    fireEvent.click(screen.getByText(/confirmar agendamento/i))

    await waitFor(() => expect(mockBuildMultiWhatsAppUrl).toHaveBeenCalled())
    const callArgs = mockBuildMultiWhatsAppUrl.mock.calls[0][0] as { appointments: Array<{ price: number }> }
    expect(callArgs.appointments[0]).toMatchObject({ price: 150 })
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

  describe('carrinho de múltiplos atendimentos (I-B28)', () => {
    it('adds a second appointment to the cart and shows both with the combined total', async () => {
      render(<AgendarFlow services={services} />)
      await addFirstServiceToCart()

      fireEvent.click(screen.getByText(/adicionar outro procedimento/i))
      await waitFor(() => screen.getByText('Limpeza de pele'))
      fireEvent.click(screen.getByText('Limpeza de pele'))
      fireEvent.click(screen.getByText(/próximo/i))
      fireEvent.click(screen.getByRole('button', { name: /clínica/i }))
      fireEvent.click(screen.getByText(/próximo/i))
      await waitFor(() => screen.getByText(/escolha uma data e hora/i))
      fireEvent.click(screen.getAllByRole('button').find((b) => b.textContent?.match(/\d{2}\/\d{2}/))!)
      fireEvent.click(screen.getByText(/próximo/i))

      await waitFor(() => screen.getByText(/revise seus atendimentos/i))
      expect(screen.getByText('Drenagem Linfática')).toBeInTheDocument()
      expect(screen.getByText('Limpeza de pele')).toBeInTheDocument()
      expect(screen.getByText(/total: r\$\s*270,00/i)).toBeInTheDocument()
    })

    it('removes an appointment from the cart on the review step', async () => {
      render(<AgendarFlow services={services} />)
      await addFirstServiceToCart()

      fireEvent.click(screen.getByText(/remover/i))
      expect(screen.queryByText('Drenagem Linfática')).not.toBeInTheDocument()
    })

    it('sends all cart appointments in a single createBookingsAction call on submit', async () => {
      render(<AgendarFlow services={services} />)
      await addFirstServiceToCart()
      fireEvent.click(screen.getByText(/continuar/i))
      await waitFor(() => screen.getByPlaceholderText('Seu nome completo'))
      fireEvent.change(screen.getByPlaceholderText('Seu nome completo'), { target: { value: 'Ana Silva' } })
      fireEvent.change(screen.getByPlaceholderText('Seu telefone (WhatsApp)'), { target: { value: '11987654321' } })
      fireEvent.click(screen.getByText(/confirmar agendamento/i))

      await waitFor(() => expect(mockCreateBookings).toHaveBeenCalledTimes(1))
      expect(mockCreateBookings.mock.calls[0][0].appointments).toHaveLength(1)
    })

    it('does not offer a slot that is already booked in the cart when adding another appointment', async () => {
      const sameServiceTwice = [services[0]]
      render(<AgendarFlow services={sameServiceTwice} />)
      await addFirstServiceToCart()

      // Segundo horário disponível deveria excluir o que já está no carrinho.
      mockGetSlots.mockResolvedValue([{ slot_start: futureSlot, slot_end: futureSlotEnd }])

      fireEvent.click(screen.getByText(/adicionar outro procedimento/i))
      await waitFor(() => screen.getByText('Drenagem Linfática'))
      fireEvent.click(screen.getByText('Drenagem Linfática'))
      fireEvent.click(screen.getByText(/próximo/i))
      fireEvent.click(screen.getByRole('button', { name: /clínica/i }))
      fireEvent.click(screen.getByText(/próximo/i))

      await waitFor(() =>
        expect(screen.getByText(/nenhum horário disponível/i)).toBeInTheDocument()
      )
    })
  })
})
