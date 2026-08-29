'use client'

import { useEffect, useState } from 'react'
import { Settings } from 'lucide-react'
import { getSettings, updateSettings } from '@/lib/admin/actions'
  
export default function AjustesPage() {
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)  
  const [saved, setSaved] = useState(false)
  
  const [serviceArea, setServiceArea] = useState<string[]>([])
  const [serviceAreaInput, setServiceAreaInput] = useState('')
  const [whatsappNumber, setWhatsappNumber] = useState('')
  const [cancellationPolicy, setCancellationPolicy] = useState({
    refundable_hours_before: 72,
    reschedule_hours_before: 48,
    max_reschedules: 1,
  })

  useEffect(() => {
    const loadSettings = async () => {
      setLoading(true)
      const [areaResult, whatsappResult, policyResult] = await Promise.all([
        getSettings('service_area'),
        getSettings('whatsapp_number'),
        getSettings('cancellation_policy'),
      ])

      if (areaResult.data) {
        setServiceArea(Array.isArray(areaResult.data) ? areaResult.data : [])
      }
      if (whatsappResult.data) {
        setWhatsappNumber(typeof whatsappResult.data === 'string' ? whatsappResult.data.replace(/^"|"$/g, '') : '')
      }
      if (policyResult.data) {
        setCancellationPolicy(policyResult.data)
      }

      setLoading(false)
    }

    void loadSettings()
  }, [])

  const handleSave = async () => {
    setError(null)
    setSaved(false)

    const results = await Promise.all([
      updateSettings('service_area', serviceArea),
      updateSettings('whatsapp_number', whatsappNumber),
      updateSettings('cancellation_policy', cancellationPolicy),
    ])

    if (results.some(r => r.error)) {
      setError('Erro ao salvar configurações')
    } else {
      setSaved(true)
      setTimeout(() => setSaved(false), 2000)
    }
  }

  const handleAddServiceArea = () => {
    if (serviceAreaInput.trim() && !serviceArea.includes(serviceAreaInput.trim())) {
      setServiceArea([...serviceArea, serviceAreaInput.trim()])
      setServiceAreaInput('')
    }
  }

  const handleRemoveServiceArea = (area: string) => {
    setServiceArea(serviceArea.filter(a => a !== area))
  }

  if (loading) return <div className="text-forest-800">Carregando...</div>

  return (
    <div>
      <div className="flex items-center gap-3 mb-8">
        <Settings className="w-8 h-8 text-caramel-500" />
        <h1 className="text-3xl font-bold text-forest-800">Ajustes</h1>
      </div>

      {error && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
          {error}
        </div>
      )}

      {saved && (
        <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg text-green-700 text-sm">
          Configurações salvas com sucesso!
        </div>
      )}

      <div className="space-y-8 max-w-2xl">
        {/* Área de Atendimento */}
        <div className="bg-white rounded-xl border border-sage-200 p-6">
          <h2 className="text-lg font-bold text-forest-800 mb-4">Área de Atendimento</h2>
          <p className="text-sm text-sage-600 mb-4">Adicione as cidades/regiões onde você atende</p>

          <div className="flex gap-2 mb-4">
            <input
              type="text"
              value={serviceAreaInput}
              onChange={(e) => setServiceAreaInput(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleAddServiceArea()}
              placeholder="Ex: São José dos Campos"
              className="flex-1 px-3 py-2 border border-sage-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-caramel-500"
            />
            <button
              onClick={handleAddServiceArea}
              className="px-4 py-2 bg-caramel-500 text-white rounded-lg hover:bg-caramel-600 transition-colors font-medium"
            >
              Adicionar
            </button>
          </div>

          <div className="flex flex-wrap gap-2">
            {serviceArea.map((area) => (
              <div key={area} className="bg-caramel-100 text-caramel-800 px-3 py-2 rounded-lg flex items-center gap-2">
                <span>{area}</span>
                <button
                  onClick={() => handleRemoveServiceArea(area)}
                  className="text-caramel-600 hover:text-caramel-900 font-bold"
                >
                  ×
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* WhatsApp */}
        <div className="bg-white rounded-xl border border-sage-200 p-6">
          <h2 className="text-lg font-bold text-forest-800 mb-4">WhatsApp</h2>
          <p className="text-sm text-sage-600 mb-4">Número de WhatsApp para comunicação com clientes</p>

          <div>
            <label className="block text-sm font-medium text-forest-800 mb-2">Número (com DDD)</label>
            <input
              type="text"
              value={whatsappNumber}
              onChange={(e) => setWhatsappNumber(e.target.value)}
              placeholder="Ex: 5512988578076"
              className="w-full px-3 py-2 border border-sage-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-caramel-500"
            />
            <p className="text-xs text-sage-600 mt-1">Formato: código do país + DDD + número</p>
          </div>
        </div>

        {/* Política de Cancelamento */}
        <div className="bg-white rounded-xl border border-sage-200 p-6">
          <h2 className="text-lg font-bold text-forest-800 mb-4">Política de Cancelamento</h2>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-forest-800 mb-2">Reembolso até quantas horas antes?</label>
              <input
                type="number"
                value={cancellationPolicy.refundable_hours_before}
                onChange={(e) => setCancellationPolicy({
                  ...cancellationPolicy,
                  refundable_hours_before: parseInt(e.target.value),
                })}
                className="w-full px-3 py-2 border border-sage-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-caramel-500"
              />
              <p className="text-xs text-sage-600 mt-1">Número de horas antes do agendamento</p>
            </div>

            <div>
              <label className="block text-sm font-medium text-forest-800 mb-2">Reagendamento até quantas horas antes?</label>
              <input
                type="number"
                value={cancellationPolicy.reschedule_hours_before}
                onChange={(e) => setCancellationPolicy({
                  ...cancellationPolicy,
                  reschedule_hours_before: parseInt(e.target.value),
                })}
                className="w-full px-3 py-2 border border-sage-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-caramel-500"
              />
              <p className="text-xs text-sage-600 mt-1">Número de horas antes do agendamento</p>
            </div>

            <div>
              <label className="block text-sm font-medium text-forest-800 mb-2">Máximo de reagendamentos permitidos</label>
              <input
                type="number"
                value={cancellationPolicy.max_reschedules}
                onChange={(e) => setCancellationPolicy({
                  ...cancellationPolicy,
                  max_reschedules: parseInt(e.target.value),
                })}
                className="w-full px-3 py-2 border border-sage-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-caramel-500"
              />
              <p className="text-xs text-sage-600 mt-1">Número máximo de vezes que um cliente pode reagendar</p>
            </div>
          </div>
        </div>

        {/* Botão de Salvar */}
        <div className="flex gap-3">
          <button
            onClick={handleSave}
            className="flex-1 px-6 py-3 bg-caramel-500 text-white rounded-lg hover:bg-caramel-600 transition-colors font-semibold text-center"
          >
            Salvar Configurações
          </button>
        </div>
      </div>
    </div>
  )
}
