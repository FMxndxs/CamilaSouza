/* eslint-disable @typescript-eslint/no-explicit-any */
'use client'

import { useEffect, useState } from 'react'
import { ShoppingBag, Trash2, Edit2 } from 'lucide-react'
import { getServices, createService, updateService, deleteService } from '@/lib/admin/actions'
import type { Service } from '@/types/domain'

export default function ServicosPage() {
  const [services, setServices] = useState<Service[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [editingId, setEditingId] = useState<string | null>(null)

  const [formData, setFormData] = useState({
    name: '',
    slug: '',
    description: '',
    duration_min: 60,
    price_from: null as number | null,
    allows_home_spa: false,
    indications: '',
    contraindications: '',
    is_active: true,
    sort_order: 0,
  })

  useEffect(() => {
    loadServices()
  }, [])

  async function loadServices() {
    setLoading(true)
    const { data, error } = await getServices()
    if (error) setError(error)
    setServices(data)
    setLoading(false)
  }

  function generateSlug(name: string): string {
    return name
      .toLowerCase()
      .normalize('NFD')
      .replace(/[̀-ͯ]/g, '')
      .replace(/[^\w\s-]/g, '')
      .trim()
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)

    const serviceData = {
      ...formData,
      slug: formData.slug || generateSlug(formData.name),
      price_from: formData.price_from ? parseFloat(formData.price_from.toString()) : null,
      indications: formData.indications ? formData.indications.split(',').map(s => s.trim()).filter(Boolean) : null,
      contraindications: formData.contraindications ? formData.contraindications.split(',').map(s => s.trim()).filter(Boolean) : null,
    }

    let result
    if (editingId) {
      result = await updateService(editingId, serviceData)
    } else {
      result = await createService(serviceData as any)
    }

    if (result.error) {
      setError(result.error)
    } else {
      await loadServices()
      setFormData({
        name: '',
        slug: '',
        description: '',
        duration_min: 60,
        price_from: null,
        allows_home_spa: false,
        indications: '',
        contraindications: '',
        is_active: true,
        sort_order: 0,
      })
      setEditingId(null)
    }
  }

  function handleEdit(service: Service) {
    setEditingId(service.id)
    setFormData({
      name: service.name,
      slug: service.slug,
      description: service.description || '',
      duration_min: service.duration_min,
      price_from: service.price_from,
      allows_home_spa: service.allows_home_spa,
      indications: service.indications?.join(', ') || '',
      contraindications: service.contraindications?.join(', ') || '',
      is_active: service.is_active,
      sort_order: service.sort_order,
    })
  }

  async function handleDelete(id: string) {
    if (confirm('Tem certeza?')) {
      const { error } = await deleteService(id)
      if (error) {
        setError(error)
      } else {
        setServices(services.filter(s => s.id !== id))
      }
    }
  }

  if (loading) return <div className="text-forest-800">Carregando...</div>

  return (
    <div>
      <div className="flex items-center gap-3 mb-8">
        <ShoppingBag className="w-8 h-8 text-caramel-500" />
        <h1 className="text-3xl font-bold text-forest-800">Serviços</h1>
      </div>

      {error && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
          {error}
        </div>
      )}

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Formulário */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-xl border border-sage-200 p-6 sticky top-6">
            <h2 className="text-lg font-bold text-forest-800 mb-4">
              {editingId ? 'Editar Serviço' : 'Novo Serviço'}
            </h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-forest-800 mb-1">Nome</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                  className="w-full px-3 py-2 border border-sage-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-caramel-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-forest-800 mb-1">Slug</label>
                <input
                  type="text"
                  value={formData.slug}
                  onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
                  className="w-full px-3 py-2 border border-sage-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-caramel-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-forest-800 mb-1">Descrição</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  rows={3}
                  className="w-full px-3 py-2 border border-sage-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-caramel-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-forest-800 mb-1">Duração (min)</label>
                  <input
                    type="number"
                    value={formData.duration_min}
                    onChange={(e) => setFormData({ ...formData, duration_min: parseInt(e.target.value) })}
                    className="w-full px-3 py-2 border border-sage-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-caramel-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-forest-800 mb-1">Preço (a partir de)</label>
                  <input
                    type="number"
                    step="0.01"
                    value={formData.price_from || ''}
                    onChange={(e) => setFormData({ ...formData, price_from: e.target.value ? parseFloat(e.target.value) : null })}
                    className="w-full px-3 py-2 border border-sage-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-caramel-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-forest-800 mb-1">Indicações (separadas por vírgula)</label>
                <textarea
                  value={formData.indications}
                  onChange={(e) => setFormData({ ...formData, indications: e.target.value })}
                  rows={2}
                  placeholder="Ex: Inchaço, Circulação"
                  className="w-full px-3 py-2 border border-sage-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-caramel-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-forest-800 mb-1">Contraindicações (separadas por vírgula)</label>
                <textarea
                  value={formData.contraindications}
                  onChange={(e) => setFormData({ ...formData, contraindications: e.target.value })}
                  rows={2}
                  placeholder="Ex: Gravidez, Ferimentos"
                  className="w-full px-3 py-2 border border-sage-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-caramel-500"
                />
              </div>

              <div>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.allows_home_spa}
                    onChange={(e) => setFormData({ ...formData, allows_home_spa: e.target.checked })}
                    className="rounded"
                  />
                  <span className="text-sm font-medium text-forest-800">Permite Home Spa</span>
                </label>
              </div>

              <div>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.is_active}
                    onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })}
                    className="rounded"
                  />
                  <span className="text-sm font-medium text-forest-800">Ativo</span>
                </label>
              </div>

              <div className="flex gap-2">
                <button
                  type="submit"
                  className="flex-1 px-4 py-2 bg-caramel-500 text-white rounded-lg hover:bg-caramel-600 transition-colors font-medium"
                >
                  {editingId ? 'Atualizar' : 'Criar'}
                </button>
                {editingId && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingId(null)
                      setFormData({
                        name: '',
                        slug: '',
                        description: '',
                        duration_min: 60,
                        price_from: null,
                        allows_home_spa: false,
                        indications: '',
                        contraindications: '',
                        is_active: true,
                        sort_order: 0,
                      })
                    }}
                    className="flex-1 px-4 py-2 bg-sand-200 text-forest-800 rounded-lg hover:bg-sand-300 transition-colors font-medium"
                  >
                    Cancelar
                  </button>
                )}
              </div>
            </form>
          </div>
        </div>

        {/* Lista */}
        <div className="lg:col-span-2">
          <div className="space-y-3">
            {services.map((service) => (
              <div key={service.id} className="bg-white rounded-lg border border-sage-200 p-4">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="font-semibold text-forest-800">{service.name}</h3>
                      {!service.is_active && <span className="text-xs bg-red-100 text-red-700 px-2 py-1 rounded">Inativo</span>}
                    </div>
                    <p className="text-sm text-sage-600 mb-2">{service.description}</p>
                    <div className="flex gap-4 text-xs text-sage-600">
                      <span>{service.duration_min}min</span>
                      {service.price_from && <span>R$ {service.price_from.toFixed(2)}</span>}
                      {service.allows_home_spa && <span>Home Spa</span>}
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleEdit(service)}
                      className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(service.id)}
                      className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
