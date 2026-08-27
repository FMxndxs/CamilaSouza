/* eslint-disable @typescript-eslint/no-explicit-any */
'use client'

import { useEffect, useState } from 'react'
import { getBookings, updateBookingStatus, createBookingAsAdmin, createRecurringBookings, getServices } from '@/lib/admin/actions'
import { Calendar, AlertCircle, List, CalendarDays, Plus, Repeat, Trash2 } from 'lucide-react'
import { WEEKDAYS } from '@/lib/booking/weekdays'
import { buildCustomerConfirmationMessage } from '@/lib/utils/whatsapp'
import { AdminCalendar } from '@/components/admin/AdminCalendar'
import { STATUS_LABELS, STATUS_BADGE_COLORS } from '@/lib/booking/statusLabels'
import { seriesProgressLabel, futureSessionIdsInSeries } from '@/lib/booking/recurrence'
import { suggestWeeklySessions } from '@/lib/booking/weeklySuggestions'

type Booking = any

const STATUS_COLORS: Record<string, string> = {
  pending_confirmation: 'bg-yellow-50 border-yellow-200',
  confirmed: 'bg-green-50 border-green-200',
  cancelled: 'bg-red-50 border-red-200',
  no_show: 'bg-orange-50 border-orange-200',
  done: 'bg-blue-50 border-blue-200',
}

const EMPTY_NEW_BOOKING = {
  customer_name: '',
  customer_phone: '',
  customer_email: '',
  service_id: '',
  location: 'clinic' as 'clinic' | 'home_spa',
  starts_at: '',
  notes: '',
}

const EMPTY_RECURRING = {
  customer_name: '',
  customer_phone: '',
  customer_email: '',
  service_id: '',
  location: 'clinic' as 'clinic' | 'home_spa',
  notes: '',
}

// K-B6 — só preenche a lista de sessões abaixo; não é mais o que o servidor recebe.
const EMPTY_SUGGESTION = { weekday: 2, time: '09:00', startDate: '', sessionCount: 10 }

export default function AgendaPage() {
  const [bookings, setBookings] = useState<Booking[]>([])
  const [selectedStatus, setSelectedStatus] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [layout, setLayout] = useState<'list' | 'calendar'>('list')
  const [services, setServices] = useState<any[]>([])
  const [showNewBooking, setShowNewBooking] = useState(false)
  const [newBooking, setNewBooking] = useState(EMPTY_NEW_BOOKING)
  const [creating, setCreating] = useState(false)
  const [showRecurring, setShowRecurring] = useState(false)
  const [recurring, setRecurring] = useState(EMPTY_RECURRING)
  const [suggestion, setSuggestion] = useState(EMPTY_SUGGESTION)
  const [sessions, setSessions] = useState<{ date: string; time: string }[]>([])
  const [creatingRecurring, setCreatingRecurring] = useState(false)
  const [recurringResult, setRecurringResult] = useState<{ successes: number; failures: { date: string; error: string }[] } | null>(null)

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
    getServices().then(({ data }) => setServices(data || []))
  }, [])

  async function handleCreateBooking() {
    if (!newBooking.customer_name || !newBooking.customer_phone || !newBooking.service_id || !newBooking.starts_at) {
      setError('Preencha cliente, telefone, serviço e data/hora')
      return
    }
    setCreating(true)
    // Offset fixo -03:00 (America/Sao_Paulo, sem horário de verão desde
    // 2019) em vez de `new Date(...).toISOString()`: esse último depende do
    // fuso do runtime que interpreta a string, que na prática é sempre o do
    // navegador de quem preenche o formulário — mas fica implícito. Mesmo
    // padrão explícito já usado na série recorrente (K-B4/K-B6).
    const { error, booking } = await createBookingAsAdmin({
      ...newBooking,
      starts_at: `${newBooking.starts_at}:00-03:00`,
    })
    setCreating(false)
    if (error) {
      setError(error)
      return
    }
    setError(null)
    setShowNewBooking(false)
    setNewBooking(EMPTY_NEW_BOOKING)
    const service = services.find((s) => s.id === booking?.service_id)
    setBookings((prev) => [{ ...booking, services: service ? { name: service.name } : undefined }, ...prev])
  }

  function handleGenerateSuggestion() {
    if (!suggestion.startDate) {
      setError('Preencha a data de início da sugestão')
      return
    }
    setError(null)
    setSessions(suggestWeeklySessions(suggestion.weekday, suggestion.time, suggestion.startDate, suggestion.sessionCount))
  }

  function handleSessionFieldChange(index: number, field: 'date' | 'time', value: string) {
    setSessions((prev) => prev.map((s, i) => (i === index ? { ...s, [field]: value } : s)))
  }

  function handleRemoveSession(index: number) {
    setSessions((prev) => prev.filter((_, i) => i !== index))
  }

  function handleAddBlankSession() {
    setSessions((prev) => [...prev, { date: '', time: '' }])
  }

  async function handleCreateRecurring() {
    if (!recurring.customer_name || !recurring.customer_phone || !recurring.service_id || sessions.length === 0) {
      setError('Preencha cliente, telefone, serviço e ao menos uma sessão')
      return
    }
    if (sessions.some((s) => !s.date || !s.time)) {
      setError('Toda sessão precisa de data e horário preenchidos')
      return
    }
    setCreatingRecurring(true)
    const { successes, failures } = await createRecurringBookings({
      ...recurring,
      sessions: sessions.map((s) => ({ starts_at: `${s.date}T${s.time}:00-03:00` })),
    })
    setCreatingRecurring(false)
    setRecurringResult({ successes: successes.length, failures })
    if (successes.length > 0) {
      const service = services.find((s) => s.id === recurring.service_id)
      setBookings((prev) => [
        ...successes.map((b: any) => ({ ...b, services: service ? { name: service.name } : undefined })),
        ...prev,
      ])
      setRecurring(EMPTY_RECURRING)
      setSuggestion(EMPTY_SUGGESTION)
      setSessions([])
    }
  }

  async function handleStatusChange(bookingId: string, newStatus: string) {
    const { error } = await updateBookingStatus(bookingId, newStatus)
    if (error) {
      setError(error)
    } else {
      setBookings(bookings.map(b => b.id === bookingId ? { ...b, status: newStatus } : b))
    }
  }

  async function handleCancelRemaining(recurrenceGroupId: string) {
    const ids = futureSessionIdsInSeries(bookings, recurrenceGroupId)
    await Promise.all(ids.map((id) => updateBookingStatus(id, 'cancelled')))
    setBookings((prev) => prev.map((b) => (ids.includes(b.id) ? { ...b, status: 'cancelled' } : b)))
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
            onClick={() => setShowNewBooking((v) => !v)}
            className="flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium bg-forest-800 text-white hover:bg-forest-900 transition-colors"
          >
            <Plus className="w-4 h-4" /> Novo agendamento
          </button>
          <button
            onClick={() => setShowRecurring((v) => !v)}
            className="flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium bg-forest-800 text-white hover:bg-forest-900 transition-colors"
          >
            <Repeat className="w-4 h-4" /> Cliente fixo / pacote de sessões
          </button>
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

      {showNewBooking && (
        <div className="mb-6 bg-white rounded-xl border border-sage-200 p-6">
          <h2 className="text-lg font-bold text-forest-800 mb-4">Novo agendamento manual</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
            <div>
              <label htmlFor="nb-name" className="block text-sm font-medium text-forest-800 mb-1">Cliente</label>
              <input
                id="nb-name"
                type="text"
                value={newBooking.customer_name}
                onChange={(e) => setNewBooking({ ...newBooking, customer_name: e.target.value })}
                className="w-full px-3 py-2 border border-sage-200 rounded-lg"
              />
            </div>
            <div>
              <label htmlFor="nb-phone" className="block text-sm font-medium text-forest-800 mb-1">Telefone</label>
              <input
                id="nb-phone"
                type="text"
                value={newBooking.customer_phone}
                onChange={(e) => setNewBooking({ ...newBooking, customer_phone: e.target.value })}
                className="w-full px-3 py-2 border border-sage-200 rounded-lg"
              />
            </div>
            <div>
              <label htmlFor="nb-email" className="block text-sm font-medium text-forest-800 mb-1">E-mail (opcional)</label>
              <input
                id="nb-email"
                type="email"
                value={newBooking.customer_email}
                onChange={(e) => setNewBooking({ ...newBooking, customer_email: e.target.value })}
                className="w-full px-3 py-2 border border-sage-200 rounded-lg"
              />
            </div>
            <div>
              <label htmlFor="nb-service" className="block text-sm font-medium text-forest-800 mb-1">Serviço</label>
              <select
                id="nb-service"
                value={newBooking.service_id}
                onChange={(e) => setNewBooking({ ...newBooking, service_id: e.target.value })}
                className="w-full px-3 py-2 border border-sage-200 rounded-lg"
              >
                <option value="">Selecione</option>
                {services.map((s) => (
                  <option key={s.id} value={s.id}>{s.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="nb-location" className="block text-sm font-medium text-forest-800 mb-1">Local</label>
              <select
                id="nb-location"
                value={newBooking.location}
                onChange={(e) => setNewBooking({ ...newBooking, location: e.target.value as 'clinic' | 'home_spa' })}
                className="w-full px-3 py-2 border border-sage-200 rounded-lg"
              >
                <option value="clinic">Clínica</option>
                <option value="home_spa">Home Spa</option>
              </select>
            </div>
            <div>
              <label htmlFor="nb-starts" className="block text-sm font-medium text-forest-800 mb-1">Data/Hora</label>
              <input
                id="nb-starts"
                type="datetime-local"
                value={newBooking.starts_at}
                onChange={(e) => setNewBooking({ ...newBooking, starts_at: e.target.value })}
                className="w-full px-3 py-2 border border-sage-200 rounded-lg"
              />
            </div>
          </div>
          <div className="mb-4">
            <label htmlFor="nb-notes" className="block text-sm font-medium text-forest-800 mb-1">Observações</label>
            <input
              id="nb-notes"
              type="text"
              value={newBooking.notes}
              onChange={(e) => setNewBooking({ ...newBooking, notes: e.target.value })}
              className="w-full px-3 py-2 border border-sage-200 rounded-lg"
            />
          </div>
          <button
            onClick={handleCreateBooking}
            disabled={creating}
            className="px-4 py-2 bg-caramel-500 text-white rounded-lg hover:bg-caramel-600 transition-colors font-medium text-sm disabled:opacity-50"
          >
            {creating ? 'Criando...' : 'Criar agendamento'}
          </button>
        </div>
      )}

      {showRecurring && (
        <div className="mb-6 bg-white rounded-xl border border-sage-200 p-6">
          <h2 className="text-lg font-bold text-forest-800 mb-1">Cliente fixo / pacote de sessões</h2>
          <p className="text-sm text-sage-600 mb-4">
            Gera todas as sessões do pacote de uma vez. Cada sessão tem sua própria
            data e horário — use a sugestão semanal abaixo como ponto de partida e
            ajuste (ou adicione) o que for diferente. Enquanto uma sessão estiver
            ativa, aquele horário some do agendamento público.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
            <div>
              <label htmlFor="rc-name" className="block text-sm font-medium text-forest-800 mb-1">Cliente</label>
              <input
                id="rc-name"
                type="text"
                value={recurring.customer_name}
                onChange={(e) => setRecurring({ ...recurring, customer_name: e.target.value })}
                className="w-full px-3 py-2 border border-sage-200 rounded-lg"
              />
            </div>
            <div>
              <label htmlFor="rc-phone" className="block text-sm font-medium text-forest-800 mb-1">Telefone</label>
              <input
                id="rc-phone"
                type="text"
                value={recurring.customer_phone}
                onChange={(e) => setRecurring({ ...recurring, customer_phone: e.target.value })}
                className="w-full px-3 py-2 border border-sage-200 rounded-lg"
              />
            </div>
            <div>
              <label htmlFor="rc-email" className="block text-sm font-medium text-forest-800 mb-1">E-mail (opcional)</label>
              <input
                id="rc-email"
                type="email"
                value={recurring.customer_email}
                onChange={(e) => setRecurring({ ...recurring, customer_email: e.target.value })}
                className="w-full px-3 py-2 border border-sage-200 rounded-lg"
              />
            </div>
            <div>
              <label htmlFor="rc-service" className="block text-sm font-medium text-forest-800 mb-1">Serviço</label>
              <select
                id="rc-service"
                value={recurring.service_id}
                onChange={(e) => setRecurring({ ...recurring, service_id: e.target.value })}
                className="w-full px-3 py-2 border border-sage-200 rounded-lg"
              >
                <option value="">Selecione</option>
                {services.map((s) => (
                  <option key={s.id} value={s.id}>{s.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="rc-location" className="block text-sm font-medium text-forest-800 mb-1">Local</label>
              <select
                id="rc-location"
                value={recurring.location}
                onChange={(e) => setRecurring({ ...recurring, location: e.target.value as 'clinic' | 'home_spa' })}
                className="w-full px-3 py-2 border border-sage-200 rounded-lg"
              >
                <option value="clinic">Clínica</option>
                <option value="home_spa">Home Spa</option>
              </select>
            </div>
          </div>

          <div className="border-t border-sage-100 pt-4 mb-4">
            <h3 className="text-sm font-semibold text-forest-800 mb-3">Sugestão semanal (opcional)</h3>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-3">
              <div>
                <label htmlFor="sg-weekday" className="block text-sm font-medium text-forest-800 mb-1">Dia da semana</label>
                <select
                  id="sg-weekday"
                  value={suggestion.weekday}
                  onChange={(e) => setSuggestion({ ...suggestion, weekday: parseInt(e.target.value) })}
                  className="w-full px-3 py-2 border border-sage-200 rounded-lg"
                >
                  {WEEKDAYS.map((day, idx) => (
                    <option key={idx} value={idx}>{day}</option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="sg-time" className="block text-sm font-medium text-forest-800 mb-1">Horário</label>
                <input
                  id="sg-time"
                  type="time"
                  value={suggestion.time}
                  onChange={(e) => setSuggestion({ ...suggestion, time: e.target.value })}
                  className="w-full px-3 py-2 border border-sage-200 rounded-lg"
                />
              </div>
              <div>
                <label htmlFor="sg-start" className="block text-sm font-medium text-forest-800 mb-1">A partir de</label>
                <input
                  id="sg-start"
                  type="date"
                  value={suggestion.startDate}
                  onChange={(e) => setSuggestion({ ...suggestion, startDate: e.target.value })}
                  className="w-full px-3 py-2 border border-sage-200 rounded-lg"
                />
              </div>
              <div>
                <label htmlFor="sg-count" className="block text-sm font-medium text-forest-800 mb-1">Nº de sessões</label>
                <input
                  id="sg-count"
                  type="number"
                  min={1}
                  value={suggestion.sessionCount}
                  onChange={(e) => setSuggestion({ ...suggestion, sessionCount: parseInt(e.target.value) || 1 })}
                  className="w-full px-3 py-2 border border-sage-200 rounded-lg"
                />
              </div>
            </div>
            <button
              onClick={handleGenerateSuggestion}
              className="px-3 py-1.5 border border-sage-200 rounded-lg text-sm text-forest-800 hover:bg-sage-50 transition-colors"
            >
              Gerar sugestão
            </button>
          </div>

          <div className="mb-4">
            <h3 className="text-sm font-semibold text-forest-800 mb-2">Sessões da série</h3>
            {sessions.length === 0 && (
              <p className="text-sm text-sage-600 mb-2">Nenhuma sessão ainda — gere uma sugestão ou adicione manualmente.</p>
            )}
            <div className="space-y-2">
              {sessions.map((session, index) => (
                <div key={index} className="flex items-center gap-2">
                  <span className="text-xs text-sage-600 w-16">Sessão {index + 1}</span>
                  <input
                    type="date"
                    aria-label={`Data da sessão ${index + 1}`}
                    value={session.date}
                    onChange={(e) => handleSessionFieldChange(index, 'date', e.target.value)}
                    className="px-3 py-1.5 border border-sage-200 rounded-lg text-sm"
                  />
                  <input
                    type="time"
                    aria-label={`Horário da sessão ${index + 1}`}
                    value={session.time}
                    onChange={(e) => handleSessionFieldChange(index, 'time', e.target.value)}
                    className="px-3 py-1.5 border border-sage-200 rounded-lg text-sm"
                  />
                  <button
                    onClick={() => handleRemoveSession(index)}
                    aria-label={`Remover sessão ${index + 1}`}
                    className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
            <button
              onClick={handleAddBlankSession}
              className="mt-2 px-3 py-1.5 border border-sage-200 rounded-lg text-sm text-forest-800 hover:bg-sage-50 transition-colors flex items-center gap-1"
            >
              <Plus className="w-3.5 h-3.5" /> Adicionar sessão
            </button>
          </div>

          <button
            onClick={handleCreateRecurring}
            disabled={creatingRecurring}
            className="px-4 py-2 bg-caramel-500 text-white rounded-lg hover:bg-caramel-600 transition-colors font-medium text-sm disabled:opacity-50"
          >
            {creatingRecurring ? 'Criando série...' : 'Criar série'}
          </button>
          {recurringResult && (
            <p className="mt-3 text-sm text-forest-800">
              {recurringResult.successes} sessão(ões) criada(s).
              {recurringResult.failures.length > 0 && (
                <span className="text-red-600">
                  {' '}{recurringResult.failures.length} falhou(aram): {recurringResult.failures.map(f => `${f.date} (${f.error})`).join('; ')}
                </span>
              )}
            </p>
          )}
        </div>
      )}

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
                {filteredBookings.map((booking) => {
                  const progressLabel = seriesProgressLabel(bookings, booking)
                  return (
                  <tr key={booking.id} className={`border-b border-sage-100 ${STATUS_COLORS[booking.status]}`}>
                    <td className="px-6 py-4">
                      <div>
                        <p className="font-medium text-forest-800">{booking.customer_name}</p>
                        <p className="text-xs text-sage-600">{booking.customer_phone}</p>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-forest-800">
                      {booking.services?.name || 'N/A'}
                      {progressLabel && (
                        <span className="block text-xs text-sage-600">
                          {progressLabel}
                        </span>
                      )}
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
                        {booking.recurrence_group_id && (
                          <button
                            onClick={() => handleCancelRemaining(booking.recurrence_group_id)}
                            className="px-3 py-1 bg-red-100 text-red-700 rounded-lg text-xs font-medium hover:bg-red-200 transition-colors"
                          >
                            Cancelar sessões restantes
                          </button>
                        )}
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
                  )
                })}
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
