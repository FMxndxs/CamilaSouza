import { render, screen } from '@testing-library/react'

const mockGetUser = jest.fn()
const mockOrder = jest.fn()
const mockRedirect = jest.fn((path: string) => {
  throw new Error(`REDIRECT:${path}`)
})

jest.mock('next/navigation', () => ({
  redirect: (path: string) => mockRedirect(path),
}))

jest.mock('@/lib/supabase/server', () => ({
  createClient: async () => ({
    auth: { getUser: mockGetUser },
    from: () => ({
      select: () => ({
        eq: () => ({
          order: mockOrder,
        }),
      }),
    }),
  }),
}))

import Page from '@/app/minha-conta/agendamentos/page'

describe('MinhaContaAgendamentosPage', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  it('redirects to / when there is no logged-in user', async () => {
    mockGetUser.mockResolvedValue({ data: { user: null } })
    await expect(Page()).rejects.toThrow('REDIRECT:/')
  })

  it('lists only the bookings belonging to the logged-in user', async () => {
    mockGetUser.mockResolvedValue({ data: { user: { id: 'u1' } } })
    mockOrder.mockResolvedValue({
      data: [
        {
          id: 'b1',
          starts_at: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
          status: 'pending_confirmation',
          manage_token: 'tok-1',
          services: { name: 'Drenagem Linfática' },
        },
      ],
      error: null,
    })
    const jsx = await Page()
    render(jsx)
    expect(screen.getByText('Drenagem Linfática')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /gerenciar/i })).toHaveAttribute(
      'href',
      '/agendamento/tok-1'
    )
  })

  it('shows an empty state when the user has no bookings', async () => {
    mockGetUser.mockResolvedValue({ data: { user: { id: 'u1' } } })
    mockOrder.mockResolvedValue({ data: [], error: null })
    const jsx = await Page()
    render(jsx)
    expect(screen.getByText(/nenhum agendamento/i)).toBeInTheDocument()
  })
})
