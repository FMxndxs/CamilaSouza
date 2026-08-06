import { render, screen, fireEvent } from '@testing-library/react'
import { AdminCalendar } from '@/components/admin/AdminCalendar'

// Segunda-feira fixa — evita flakiness de teste de "semana" perto de virada de
// semana (o offset de +2 dias fica sempre dentro da mesma semana, em qualquer
// convenção de início de semana, domingo ou segunda).
const ANCHOR = new Date('2026-08-03T00:00:00.000Z')

function iso(daysFromAnchor: number, hour = 10) {
  const d = new Date(ANCHOR)
  d.setDate(d.getDate() + daysFromAnchor)
  d.setHours(hour, 0, 0, 0)
  return d.toISOString()
}

const bookings = [
  {
    id: 'b1',
    starts_at: iso(0, 9),
    status: 'pending_confirmation',
    customer_name: 'Ana Silva',
    customer_phone: '5511987654321',
    services: { name: 'Drenagem Linfática' },
  },
  {
    id: 'b2',
    starts_at: iso(0, 14),
    status: 'confirmed',
    customer_name: 'Bia Souza',
    customer_phone: '5511987654322',
    services: { name: 'Miracle Touch' },
  },
  {
    id: 'b3',
    starts_at: iso(2, 11),
    status: 'confirmed',
    customer_name: 'Carla Lima',
    customer_phone: '5511987654323',
    services: { name: 'Modeladora' },
  },
]

describe('AdminCalendar', () => {
  const onStatusChange = jest.fn()
  const onNotify = jest.fn()

  beforeEach(() => {
    jest.clearAllMocks()
  })

  it('shows the total booking count for the visible period in month view', () => {
    render(
      <AdminCalendar bookings={bookings} onStatusChange={onStatusChange} onNotify={onNotify} initialDate={ANCHOR.toISOString()} />
    )
    expect(screen.getByText(/3 agendamentos/i)).toBeInTheDocument()
  })

  it('switches to day view and lists bookings for the selected day', () => {
    render(
      <AdminCalendar bookings={bookings} onStatusChange={onStatusChange} onNotify={onNotify} initialDate={ANCHOR.toISOString()} />
    )
    fireEvent.click(screen.getByRole('button', { name: /^dia$/i }))
    expect(screen.getByText('Ana Silva')).toBeInTheDocument()
    expect(screen.getByText('Bia Souza')).toBeInTheDocument()
    expect(screen.queryByText('Carla Lima')).not.toBeInTheDocument()
  })

  it('calls onStatusChange when confirming a pending booking from day view', () => {
    render(
      <AdminCalendar bookings={bookings} onStatusChange={onStatusChange} onNotify={onNotify} initialDate={ANCHOR.toISOString()} />
    )
    fireEvent.click(screen.getByRole('button', { name: /^dia$/i }))
    fireEvent.click(screen.getByRole('button', { name: /confirmar/i }))
    expect(onStatusChange).toHaveBeenCalledWith('b1', 'confirmed')
  })

  it('calls onNotify when clicking "Avisar" on a confirmed booking from day view', () => {
    render(
      <AdminCalendar bookings={bookings} onStatusChange={onStatusChange} onNotify={onNotify} initialDate={ANCHOR.toISOString()} />
    )
    fireEvent.click(screen.getByRole('button', { name: /^dia$/i }))
    fireEvent.click(screen.getByRole('button', { name: /avisar/i }))
    expect(onNotify).toHaveBeenCalledWith(expect.objectContaining({ id: 'b2' }))
  })

  it('switches to week view and shows bookings across the week', () => {
    render(
      <AdminCalendar bookings={bookings} onStatusChange={onStatusChange} onNotify={onNotify} initialDate={ANCHOR.toISOString()} />
    )
    fireEvent.click(screen.getByRole('button', { name: /^semana$/i }))
    expect(screen.getByText('Ana Silva')).toBeInTheDocument()
    expect(screen.getByText('Carla Lima')).toBeInTheDocument()
  })
})
