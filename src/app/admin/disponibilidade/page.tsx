/* eslint-disable @typescript-eslint/no-explicit-any */
'use client'

import { useEffect, useState } from 'react'
import { Clock, Plus, Trash2 } from 'lucide-react'
import {
  getAvailabilityRules,
  createAvailabilityRule,
  updateAvailabilityRule,
  deleteAvailabilityRule,
  getTimeOff,
  createTimeOff,
  deleteTimeOff,
} from '@/lib/admin/actions'

const DAYS = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado']

export default function DisponibilidadePage() {
  const [rules, setRules] = useState<any[]>([])
  const [timeOffs, setTimeOffs] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Form states
  const [newRule, setNewRule] = useState({ weekday: 1, start_time: '09:00', end_time: '18:00', is_active: true })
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

  async function handleAddRule() {
    if (!newRule.start_time || !newRule.end_time) {
      setError('Preencha horário de início e fim')
      return
    }
    const { error } = await createAvailabilityRule(newRule)
    if (error) {
      setError(error)
    } else {
      const { data } = await getAvailabilityRules()
      setRules(data || [])
      setNewRule({ weekday: 1, start_time: '09:00', end_time: '18:00', is_active: true })
      setError(null)
    }
  }

  async function handleDeleteRule(id: string) {
    const { error } = await deleteAvailabilityRule(id)
    if (error) {
      setError(error)
    } else {
      setRules(rules.filter(r => r.id !== id))
    }
  }

  async function handleToggleRule(id: string, isActive: boolean) {
    const { error } = await updateAvailabilityRule(id, { is_active: !isActive })
    if (error) {
      setError(error)
    } else {
      setRules(rules.map(r => r.id === id ? { ...r, is_active: !isActive } : r))
    }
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

      {/* Regras de Disponibilidade */}
      <div className="mb-10">
        <h2 className="text-xl font-bold text-forest-800 mb-4">Horários Semanais</h2>

        <div className="bg-white rounded-xl border border-sage-200 p-6 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4">
            <div>
              <label className="block text-sm font-medium text-forest-800 mb-1">Dia da Semana</label>
              <select
                value={newRule.weekday}
                onChange={(e) => setNewRule({ ...newRule, weekday: parseInt(e.target.value) })}
                className="w-full px-3 py-2 border border-sage-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-caramel-500"
              >
                {DAYS.map((day, idx) => (
                  <option key={idx} value={idx}>{day}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-forest-800 mb-1">Início</label>
              <input
                type="time"
                value={newRule.start_time}
                onChange={(e) => setNewRule({ ...newRule, start_time: e.target.value })}
                className="w-full px-3 py-2 border border-sage-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-caramel-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-forest-800 mb-1">Fim</label>
              <input
                type="time"
                value={newRule.end_time}
                onChange={(e) => setNewRule({ ...newRule, end_time: e.target.value })}
                className="w-full px-3 py-2 border border-sage-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-caramel-500"
              />
            </div>
            <div className="flex items-end">
              <button
                onClick={handleAddRule}
                className="w-full px-4 py-2 bg-caramel-500 text-white rounded-lg hover:bg-caramel-600 transition-colors font-medium text-sm flex items-center justify-center gap-2"
              >
                <Plus className="w-4 h-4" />
                Adicionar
              </button>
            </div>
          </div>
        </div>

        <div className="space-y-2">
          {rules.map((rule) => (
            <div key={rule.id} className="bg-white rounded-lg border border-sage-200 p-4 flex items-center justify-between">
              <div className="flex items-center gap-4 flex-1">
                <span className="font-medium text-forest-800 w-24">{DAYS[rule.weekday]}</span>
                <span className="text-sm text-sage-600">{rule.start_time} - {rule.end_time}</span>
              </div>
              <div className="flex items-center gap-3">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={rule.is_active}
                    onChange={() => handleToggleRule(rule.id, rule.is_active)}
                    className="rounded"
                  />
                  <span className="text-sm text-sage-600">Ativo</span>
                </label>
                <button
                  onClick={() => handleDeleteRule(rule.id)}
                  className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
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
