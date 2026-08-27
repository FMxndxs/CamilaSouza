/* eslint-disable @typescript-eslint/no-explicit-any */
'use client'

import { useEffect, useState } from 'react'
import { Clock, Plus, Trash2 } from 'lucide-react'
import {
  getAvailabilityRules,
  setWeekdaySlots,
  getTimeOff,
  createTimeOff,
  deleteTimeOff,
} from '@/lib/admin/actions'
import { WEEKDAYS as DAYS } from '@/lib/booking/weekdays'

// Grade fixa de horários cheios oferecidos por padrão (06h–21h); qualquer
// horário fora dela entra pelo campo "horário livre" por dia.
const GRID_HOURS = Array.from({ length: 16 }, (_, i) => `${String(6 + i).padStart(2, '0')}:00`)

function timesForWeekday(rules: any[], weekday: number): string[] {
  return rules
    .filter((r) => r.weekday === weekday && r.is_active !== false)
    .map((r) => r.start_time.slice(0, 5))
    .sort()
}

export default function DisponibilidadePage() {
  const [rules, setRules] = useState<any[]>([])
  const [timeOffs, setTimeOffs] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [freeSlotInputs, setFreeSlotInputs] = useState<Record<number, string>>({})
  const [copySource, setCopySource] = useState(1)

  const [newTimeOff, setNewTimeOff] = useState({ starts_at: '', ends_at: '', reason: '' })

  useEffect(() => {
    async function loadData() {
      setLoading(true)
      const [rulesResult, timeOffResult] = await Promise.all([
        getAvailabilityRules(),
        getTimeOff(),
      ])
      if (rulesResult.error) setError(rulesResult.error)
      if (timeOffResult.error) setError(timeOffResult.error)
      setRules(rulesResult.data || [])
      setTimeOffs(timeOffResult.data || [])
      setLoading(false)
    }
    loadData()
  }, [])

  // Atualiza `rules` de forma otimista, ANTES do round-trip ao servidor: os
  // handlers abaixo leem `timesForWeekday(rules, weekday)` a cada clique, e o
  // round-trip real leva 1-2s (Supabase). Sem isso, dois cliques rápidos no
  // mesmo dia calculam `next` a partir do mesmo estado obsoleto e o segundo
  // save sobrescreve o primeiro. Atualizando o estado local antes do await,
  // o próximo clique (um evento de usuário separado, sempre depois de um
  // re-render) já lê o resultado do anterior.
  async function saveWeekdaySlots(weekday: number, times: string[]) {
    const sorted = [...new Set(times)].sort()
    const previous = rules.filter((r) => r.weekday === weekday)
    setRules((prev) => [
      ...prev.filter((r) => r.weekday !== weekday),
      ...sorted.map((start_time) => ({ id: `${weekday}-${start_time}`, weekday, start_time, is_active: true })),
    ])
    const { error } = await setWeekdaySlots(weekday, sorted)
    if (error) {
      setError(error)
      setRules((prev) => [...prev.filter((r) => r.weekday !== weekday), ...previous])
      return
    }
    setError(null)
  }

  function handleToggleHour(weekday: number, hour: string) {
    const current = timesForWeekday(rules, weekday)
    const next = current.includes(hour) ? current.filter((h) => h !== hour) : [...current, hour]
    saveWeekdaySlots(weekday, next)
  }

  function handleAddFreeSlot(weekday: number) {
    const value = freeSlotInputs[weekday]
    if (!value) return
    const current = timesForWeekday(rules, weekday)
    saveWeekdaySlots(weekday, [...current, value])
    setFreeSlotInputs((prev) => ({ ...prev, [weekday]: '' }))
  }

  function handleCopyFrom(targetWeekday: number) {
    saveWeekdaySlots(targetWeekday, timesForWeekday(rules, copySource))
  }

  async function handleAddTimeOff() {
    if (!newTimeOff.starts_at || !newTimeOff.ends_at) {
      setError('Preencha data de início e fim')
      return
    }
    const { error } = await createTimeOff(newTimeOff)
    if (error) {
      setError(error)
    } else {
      const { data } = await getTimeOff()
      setTimeOffs(data || [])
      setNewTimeOff({ starts_at: '', ends_at: '', reason: '' })
      setError(null)
    }
  }

  async function handleDeleteTimeOff(id: string) {
    const { error } = await deleteTimeOff(id)
    if (error) {
      setError(error)
    } else {
      setTimeOffs(timeOffs.filter(t => t.id !== id))
    }
  }

  function formatDateTime(isoString: string): string {
    return new Date(isoString).toLocaleDateString('pt-BR')
  }

  if (loading) return <div className="text-forest-800">Carregando...</div>

  return (
    <div>
      <div className="flex items-center gap-3 mb-8">
        <Clock className="w-8 h-8 text-caramel-500" />
        <h1 className="text-3xl font-bold text-forest-800">Disponibilidade</h1>
      </div>

      {error && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
          {error}
        </div>
      )}

      {/* Grade de horários por dia da semana (K-B2) */}
      <div className="mb-10">
        <h2 className="text-xl font-bold text-forest-800 mb-4">Horários Semanais</h2>
        <p className="text-sm text-sage-600 mb-4">
          Marque os horários que você atende em cada dia. Cada dia pode ter uma grade
          diferente — sem quantidade fixa de horários.
        </p>

        <div className="flex items-center gap-2 mb-4 text-sm">
          <label htmlFor="copy-source" className="text-forest-800">Copiar de</label>
          <select
            id="copy-source"
            value={copySource}
            onChange={(e) => setCopySource(parseInt(e.target.value))}
            className="px-2 py-1 border border-sage-200 rounded-lg"
          >
            {DAYS.map((day, idx) => (
              <option key={idx} value={idx}>{day}</option>
            ))}
          </select>
          <span className="text-sage-600">para o dia desejado, usando o botão em cada grade abaixo.</span>
        </div>

        <div className="space-y-6">
          {DAYS.map((day, weekday) => {
            const active = timesForWeekday(rules, weekday)
            return (
              <div key={weekday} className="bg-white rounded-xl border border-sage-200 p-6">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-bold text-forest-800">{day}</h3>
                  <button
                    onClick={() => handleCopyFrom(weekday)}
                    className="text-xs px-3 py-1 border border-sage-200 rounded-lg text-sage-600 hover:bg-sage-50 transition-colors"
                  >
                    Copiar de {DAYS[copySource]}
                  </button>
                </div>
                <div className="grid grid-cols-4 sm:grid-cols-8 gap-2 mb-4">
                  {GRID_HOURS.map((hour) => (
                    <label
                      key={hour}
                      className="flex items-center gap-1.5 text-sm cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        aria-label={`${day} ${hour}`}
                        checked={active.includes(hour)}
                        onChange={() => handleToggleHour(weekday, hour)}
                        className="rounded"
                      />
                      {hour}
                    </label>
                  ))}
                </div>
                <div className="flex items-end gap-2">
                  <div>
                    <label htmlFor={`free-${weekday}`} className="block text-xs text-sage-600 mb-1">
                      Horário livre ({day})
                    </label>
                    <input
                      id={`free-${weekday}`}
                      type="time"
                      value={freeSlotInputs[weekday] || ''}
                      onChange={(e) =>
                        setFreeSlotInputs((prev) => ({ ...prev, [weekday]: e.target.value }))
                      }
                      className="px-2 py-1 border border-sage-200 rounded-lg text-sm"
                    />
                  </div>
                  <button
                    onClick={() => handleAddFreeSlot(weekday)}
                    className="px-3 py-1.5 bg-caramel-500 text-white rounded-lg hover:bg-caramel-600 transition-colors text-sm flex items-center gap-1"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Adicionar horário livre
                  </button>
                </div>
                {active.length > 0 && (
                  <p className="mt-3 text-xs text-sage-600">
                    Grade atual: {active.join(', ')}
                  </p>
                )}
              </div>
            )
          })}
        </div>
      </div>

      {/* Folgas Pontuais */}
      <div>
        <h2 className="text-xl font-bold text-forest-800 mb-4">Folgas Pontuais</h2>

        <div className="bg-white rounded-xl border border-sage-200 p-6 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
            <div>
              <label className="block text-sm font-medium text-forest-800 mb-1">Início</label>
              <input
                type="date"
                value={newTimeOff.starts_at.split('T')[0]}
                onChange={(e) => setNewTimeOff({ ...newTimeOff, starts_at: e.target.value + 'T00:00:00' })}
                className="w-full px-3 py-2 border border-sage-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-caramel-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-forest-800 mb-1">Fim</label>
              <input
                type="date"
                value={newTimeOff.ends_at.split('T')[0]}
                onChange={(e) => setNewTimeOff({ ...newTimeOff, ends_at: e.target.value + 'T23:59:59' })}
                className="w-full px-3 py-2 border border-sage-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-caramel-500"
              />
            </div>
            <div className="flex items-end">
              <button
                onClick={handleAddTimeOff}
                className="w-full px-4 py-2 bg-caramel-500 text-white rounded-lg hover:bg-caramel-600 transition-colors font-medium text-sm flex items-center justify-center gap-2"
              >
                <Plus className="w-4 h-4" />
                Adicionar
              </button>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-forest-800 mb-1">Motivo (opcional)</label>
            <input
              type="text"
              value={newTimeOff.reason}
              onChange={(e) => setNewTimeOff({ ...newTimeOff, reason: e.target.value })}
              placeholder="Ex: Férias, Feriado"
              className="w-full px-3 py-2 border border-sage-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-caramel-500"
            />
          </div>
        </div>

        <div className="space-y-2">
          {timeOffs.map((timeOff) => (
            <div key={timeOff.id} className="bg-white rounded-lg border border-sage-200 p-4 flex items-center justify-between">
              <div className="flex-1">
                <p className="font-medium text-forest-800">
                  {formatDateTime(timeOff.starts_at)} a {formatDateTime(timeOff.ends_at)}
                </p>
                {timeOff.reason && <p className="text-sm text-sage-600">{timeOff.reason}</p>}
              </div>
              <button
                onClick={() => handleDeleteTimeOff(timeOff.id)}
                className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
