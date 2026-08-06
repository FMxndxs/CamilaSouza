'use client';

import { useMemo, useState } from 'react';
import { STATUS_LABELS, STATUS_BADGE_COLORS } from '@/lib/booking/statusLabels';

interface CalendarBooking {
  id: string;
  starts_at: string;
  status: string;
  customer_name: string;
  customer_phone: string;
  services?: { name?: string } | null;
}

interface AdminCalendarProps {
  bookings: CalendarBooking[];
  onStatusChange: (id: string, status: string) => void;
  onNotify: (booking: CalendarBooking) => void;
  /** ISO date usada como ponto de partida — sobretudo para testes; padrão: agora. */
  initialDate?: string;
}

type ViewMode = 'month' | 'week' | 'day';

function dateKey(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

function startOfWeek(date: Date): Date {
  const d = new Date(date);
  d.setDate(d.getDate() - d.getDay());
  d.setHours(0, 0, 0, 0);
  return d;
}

function startOfMonth(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), 1);
}

function addDays(date: Date, days: number): Date {
  const d = new Date(date);
  d.setDate(d.getDate() + days);
  return d;
}

function formatTime(iso: string): string {
  return new Date(iso).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
}

function BookingActions({
  booking,
  onStatusChange,
  onNotify,
}: {
  booking: CalendarBooking;
  onStatusChange: (id: string, status: string) => void;
  onNotify: (booking: CalendarBooking) => void;
}) {
  if (booking.status === 'pending_confirmation') {
    return (
      <div className="mt-2 flex gap-2">
        <button
          onClick={() => onStatusChange(booking.id, 'confirmed')}
          className="rounded-lg bg-green-100 px-2 py-1 text-xs font-medium text-green-700 hover:bg-green-200"
        >
          Confirmar
        </button>
        <button
          onClick={() => onStatusChange(booking.id, 'cancelled')}
          className="rounded-lg bg-red-100 px-2 py-1 text-xs font-medium text-red-700 hover:bg-red-200"
        >
          Cancelar
        </button>
      </div>
    );
  }
  if (booking.status === 'confirmed') {
    return (
      <div className="mt-2 flex gap-2">
        <button
          onClick={() => onStatusChange(booking.id, 'done')}
          className="rounded-lg bg-blue-100 px-2 py-1 text-xs font-medium text-blue-700 hover:bg-blue-200"
        >
          Concluir
        </button>
        <button
          onClick={() => onNotify(booking)}
          className="rounded-lg bg-blue-100 px-2 py-1 text-xs font-medium text-blue-700 hover:bg-blue-200"
        >
          Avisar
        </button>
      </div>
    );
  }
  return null;
}

function BookingCard({
  booking,
  onStatusChange,
  onNotify,
}: {
  booking: CalendarBooking;
  onStatusChange: (id: string, status: string) => void;
  onNotify: (booking: CalendarBooking) => void;
}) {
  return (
    <div className="rounded-lg border border-sage-200 bg-white p-3">
      <p className="text-xs font-semibold text-forest-800">{formatTime(booking.starts_at)}</p>
      <p className="text-sm font-medium text-forest-800">{booking.customer_name}</p>
      <p className="text-xs text-sage-600">{booking.services?.name || 'Serviço'}</p>
      <span
        className={`mt-1 inline-block rounded-full px-2 py-0.5 text-[10px] font-semibold ${STATUS_BADGE_COLORS[booking.status]}`}
      >
        {STATUS_LABELS[booking.status] || booking.status}
      </span>
      <BookingActions booking={booking} onStatusChange={onStatusChange} onNotify={onNotify} />
    </div>
  );
}

export function AdminCalendar({ bookings, onStatusChange, onNotify, initialDate }: AdminCalendarProps) {
  const [view, setView] = useState<ViewMode>('month');
  const [anchor, setAnchor] = useState(() => (initialDate ? new Date(initialDate) : new Date()));

  const byDay = useMemo(() => {
    const map = new Map<string, CalendarBooking[]>();
    for (const booking of bookings) {
      const key = dateKey(new Date(booking.starts_at));
      const list = map.get(key) || [];
      list.push(booking);
      map.set(key, list);
    }
    for (const list of map.values()) {
      list.sort((a, b) => a.starts_at.localeCompare(b.starts_at));
    }
    return map;
  }, [bookings]);

  const periodBookings = useMemo(() => {
    if (view === 'day') {
      return byDay.get(dateKey(anchor)) || [];
    }
    if (view === 'week') {
      const start = startOfWeek(anchor);
      const days = Array.from({ length: 7 }, (_, i) => dateKey(addDays(start, i)));
      return days.flatMap((key) => byDay.get(key) || []);
    }
    // month
    const month = anchor.getMonth();
    const year = anchor.getFullYear();
    return bookings.filter((b) => {
      const d = new Date(b.starts_at);
      return d.getMonth() === month && d.getFullYear() === year;
    });
  }, [view, anchor, byDay, bookings]);

  function navigate(delta: number) {
    if (view === 'day') setAnchor((prev) => addDays(prev, delta));
    else if (view === 'week') setAnchor((prev) => addDays(prev, delta * 7));
    else setAnchor((prev) => new Date(prev.getFullYear(), prev.getMonth() + delta, 1));
  }

  const monthLabel = anchor.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-2">
          {(['month', 'week', 'day'] as ViewMode[]).map((v) => (
            <button
              key={v}
              onClick={() => setView(v)}
              className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
                view === v ? 'bg-caramel-500 text-white' : 'bg-sand-200 text-forest-800 hover:bg-sand-300'
              }`}
            >
              {v === 'month' ? 'Mês' : v === 'week' ? 'Semana' : 'Dia'}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-3">
          <button onClick={() => navigate(-1)} className="rounded-lg px-2 py-1 text-forest-800 hover:bg-sand-200">
            ←
          </button>
          <button
            onClick={() => setAnchor(new Date())}
            className="rounded-lg px-2 py-1 text-sm text-forest-800 hover:bg-sand-200"
          >
            Hoje
          </button>
          <button onClick={() => navigate(1)} className="rounded-lg px-2 py-1 text-forest-800 hover:bg-sand-200">
            →
          </button>
        </div>

        <p className="text-sm font-semibold text-forest-800">
          {periodBookings.length} agendamento{periodBookings.length === 1 ? '' : 's'}
        </p>
      </div>

      {view === 'month' && (
        <MonthGrid
          anchor={anchor}
          byDay={byDay}
          onSelectDay={(date) => {
            setAnchor(date);
            setView('day');
          }}
        />
      )}

      {view === 'week' && (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-7">
          {Array.from({ length: 7 }, (_, i) => {
            const day = addDays(startOfWeek(anchor), i);
            const dayBookings = byDay.get(dateKey(day)) || [];
            return (
              <div key={i} className="space-y-2">
                <p className="text-xs font-semibold uppercase text-sage-600">
                  {day.toLocaleDateString('pt-BR', { weekday: 'short', day: '2-digit' })}
                </p>
                {dayBookings.map((b) => (
                  <BookingCard key={b.id} booking={b} onStatusChange={onStatusChange} onNotify={onNotify} />
                ))}
              </div>
            );
          })}
        </div>
      )}

      {view === 'day' && (
        <div className="space-y-3">
          <p className="font-body text-sm text-forest-800/70">
            {anchor.toLocaleDateString('pt-BR', { weekday: 'long', day: '2-digit', month: 'long' })}
          </p>
          {periodBookings.length === 0 ? (
            <p className="text-sm text-sage-600">Nenhum agendamento neste dia.</p>
          ) : (
            periodBookings.map((b) => (
              <BookingCard key={b.id} booking={b} onStatusChange={onStatusChange} onNotify={onNotify} />
            ))
          )}
        </div>
      )}

      {view !== 'day' && (
        <p className="mt-2 font-body text-xs capitalize text-sage-600">{monthLabel}</p>
      )}
    </div>
  );
}

function MonthGrid({
  anchor,
  byDay,
  onSelectDay,
}: {
  anchor: Date;
  byDay: Map<string, CalendarBooking[]>;
  onSelectDay: (date: Date) => void;
}) {
  const firstDay = startOfMonth(anchor);
  const gridStart = startOfWeek(firstDay);
  const cells = Array.from({ length: 42 }, (_, i) => addDays(gridStart, i));
  const month = anchor.getMonth();

  return (
    <div className="grid grid-cols-7 gap-1">
      {cells.map((day, idx) => {
        const key = dateKey(day);
        const count = (byDay.get(key) || []).length;
        const inMonth = day.getMonth() === month;
        return (
          <button
            key={idx}
            onClick={() => onSelectDay(day)}
            className={`flex flex-col items-center rounded-lg border p-2 text-xs transition-colors ${
              inMonth ? 'border-sand-200 bg-white' : 'border-transparent bg-sand-200/20 text-forest-800/40'
            } ${count > 0 ? 'hover:border-sage-600/50' : ''}`}
          >
            <span>{day.getDate()}</span>
            {count > 0 && (
              <span className="mt-1 rounded-full bg-caramel-500 px-1.5 text-[10px] text-white">{count}</span>
            )}
          </button>
        );
      })}
    </div>
  );
}
