/* eslint-disable @typescript-eslint/no-explicit-any */
'use client'

import { useEffect, useState } from 'react'
import { getBookings, updateBookingStatus } from '@/lib/admin/actions'
import { Calendar, AlertCircle, List, CalendarDays } from 'lucide-react'
import { buildCustomerConfirmationMessage } from '@/lib/utils/whatsapp'
import { AdminCalendar } from '@/components/admin/AdminCalendar'
import { STATUS_LABELS, STATUS_BADGE_COLORS } from '@/lib/booking/statusLabels'

type Booking = any

const STATUS_COLORS: Record<string, string> = {
  pending_confirmation: 'bg-yellow-50 border-yellow-200',
  confirmed: 'bg-green-50 border-green-200',
  cancelled: 'bg-red-50 border-red-200',
  no_show: 'bg-orange-50 border-orange-200',
  done: 'bg-blue-50 border-blue-200',
}

export default function AgendaPage() {
  const [bookings, setBookings] = useState<Booking[]>([])
  const [selectedStatus, setSelectedStatus] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [layout, setLayout] = useState<'list' | 'calendar'>('list')

  const filteredBookings = selectedStatus
    ? bookings.filter(b => b.status === selectedStatus)
    : bookings

  useEffect(() => {
    async function loadBookings() {
      setLoading(true)
      const { data, error } = await getBookings()
      if (error) {
        setError(error)
      } else {
        setBookings(data)
      }
      setLoading(false)
    }
    loadBookings()
  }, [])

  async function handleStatusChange(bookingId: string, newStatus: string) {
    const { error } = await updateBookingStatus(bookingId, newStatus)
    if (error) {
      setError(error)
    } else {
      setBookings(bookings.map(b => b.id === bookingId ? { ...b, status: newStatus } : b))
    }
  }

  function handleNotifyCustomer(booking: any) {
    const message = buildCustomerConfirmationMessage({
      serviceName: booking.services?.name || 'Serviço',
      startTime: booking.starts_at,
      location: booking.location,
      manageToken: booking.manage_token,
    })
    const whatsappUrl = `https://wa.me/${booking.customer_phone.replace(/\D/g, '')}?text=${encodeURIComponent(message)}`
    window.open(whatsappUrl, '_blank')
  }

  function formatDateTime(isoString: string): string {
    return new Date(isoString).toLocaleDateString('pt-BR', {
      weekday: 'short',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    })
  }

  if (loading) return <div className="text-forest-800">Carregando...</div>
  if (error) return <div className="text-red-600">Erro: {error}</div>

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <Calendar className="w-8 h-8 text-caramel-500" />
          <h1 className="text-3xl font-bold text-forest-800">Agenda</h1>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setLayout('list')}
            aria-pressed={layout === 'list'}
            className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
              layout === 'list' ? 'bg-caramel-500 text-white' : 'bg-sand-200 text-forest-800 hover:bg-sand-300'
            }`}
          >
            <List className="w-4 h-4" /> Lista
          </button>
          <button
            onClick={() => setLayout('calendar')}
            aria-pressed={layout === 'calendar'}
            className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
              layout === 'calendar' ? 'bg-caramel-500 text-white' : 'bg-sand-200 text-forest-800 hover:bg-sand-300'
            }`}
          >
            <CalendarDays className="w-4 h-4" /> Calendário
          </button>
        </div>
      </div>

      {layout === 'calendar' ? (
        <div className="rounded-xl border border-sage-200 bg-white p-4">
          <AdminCalendar
            bookings={bookings}
            onStatusChange={handleStatusChange}
            onNotify={handleNotifyCustomer}
          />
        </div>
      ) : (
        <>
      {/* Filtros */}
      <div className="mb-6 flex flex-wrap gap-2">
        <button
          onClick={() => setSelectedStatus(null)}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
            selectedStatus === null
              ? 'bg-caramel-500 text-white'
              : 'bg-sand-200 text-forest-800 hover:bg-sand-300'
          }`}
        >
          Todos ({bookings.length})
        </button>
        {Object.entries(STATUS_LABELS).map(([status, label]) => {
          const count = bookings.filter(b => b.status === status).length
          return (
            <button
              key={status}
              onClick={() => setSelectedStatus(status)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                selectedStatus === status
                  ? 'bg-caramel-500 text-white'
                  : 'bg-sand-200 text-forest-800 hover:bg-sand-300'
              }`}
            >
              {label} ({count})
            </button>
          )
        })}
      </div>

      {/* Tabela */}
      <div className="bg-white rounded-xl border border-sage-200 overflow-hidden">
        {filteredBookings.length === 0 ? (
          <div className="p-8 text-center">
            <AlertCircle className="w-12 h-12 text-sage-300 mx-auto mb-3" />
            <p className="text-sage-600">Nenhum agendamento encontrado</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-sand-100 border-b border-sage-200">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-forest-800">Cliente</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-forest-800">Serviço</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-forest-800">Data/Hora</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-forest-800">Status</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-forest-800">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-sage-200">
                {filteredBookings.map((booking) => (
                  <tr key={booking.id} className={`border-b border-sage-100 ${STATUS_COLORS[booking.status]}`}>
                    <td className="px-6 py-4">
                      <div>
                        <p className="font-medium text-forest-800">{booking.customer_name}</p>
                        <p className="text-xs text-sage-600">{booking.customer_phone}</p>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-forest-800">
                      {booking.services?.name || 'N/A'}
                    </td>
                    <td className="px-6 py-4 text-sm text-forest-800">
                      {formatDateTime(booking.starts_at)}
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${STATUS_BADGE_COLORS[booking.status]}`}>
                        {STATUS_LABELS[booking.status]}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex gap-2 flex-wrap">
                        {booking.status === 'pending_confirmation' && (
                          <>
                            <button
                              onClick={() => handleStatusChange(booking.id, 'confirmed')}
                              className="px-3 py-1 bg-green-100 text-green-700 rounded-lg text-xs font-medium hover:bg-green-200 transition-colors"
                            >
                              Confirmar
                            </button>
                            <button
                              onClick={() => handleStatusChange(booking.id, 'cancelled')}
                              className="px-3 py-1 bg-red-100 text-red-700 rounded-lg text-xs font-medium hover:bg-red-200 transition-colors"
                            >
                              Cancelar
                            </button>
                          </>
                        )}
                        {booking.status === 'confirmed' && (
                          <>
                            <button
                              onClick={() => handleStatusChange(booking.id, 'done')}
                              className="px-3 py-1 bg-blue-100 text-blue-700 rounded-lg text-xs font-medium hover:bg-blue-200 transition-colors"
                            >
                              Concluir
                            </button>
                            <button
                              onClick={() => handleStatusChange(booking.id, 'no_show')}
                              className="px-3 py-1 bg-orange-100 text-orange-700 rounded-lg text-xs font-medium hover:bg-orange-200 transition-colors"
                            >
                              Não Compareceu
                            </button>
                            <button
                              onClick={() => handleNotifyCustomer(booking)}
                              className="px-3 py-1 bg-blue-100 text-blue-700 rounded-lg text-xs font-medium hover:bg-blue-200 transition-colors"
                            >
                              Avisar
                            </button>
                          </>
                        )}
                        {booking.status === 'cancelled' && (
                          <button
                            onClick={() => handleStatusChange(booking.id, 'pending_confirmation')}
                            className="px-3 py-1 bg-yellow-100 text-yellow-700 rounded-lg text-xs font-medium hover:bg-yellow-200 transition-colors"
                          >
                            Restaurar
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
        </>
      )}
    </div>
  )
}
