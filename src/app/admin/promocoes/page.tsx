'use client'

import { useEffect, useRef, useState } from 'react'
import { Zap, Trash2, Edit2 } from 'lucide-react'
import { getPromotions, createPromotion, updatePromotion, deletePromotion } from '@/lib/admin/actions'
import ImageUploadField from '@/components/admin/ImageUploadField'
import type { Promotion } from '@/types/domain'

export default function PromocoesPage() {
  const [promotions, setPromotions] = useState<Promotion[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [editingId, setEditingId] = useState<string | null>(null)
  const formRef = useRef<HTMLDivElement>(null)

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    image_url: '',
    valid_from: '',
    valid_until: '',
    is_active: true,
    sort_order: 0,
  })

  useEffect(() => {
    loadPromotions()
  }, [])

  async function loadPromotions() {
    setLoading(true)
    const { data, error } = await getPromotions()
    if (error) setError(error)
    setPromotions(data || [])
    setLoading(false)
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)

    if (formData.valid_from && formData.valid_until && formData.valid_until < formData.valid_from) {
      setError('A data "Até" não pode ser anterior à data "Válido de"')
      return
    }

    const promotionData = {
      title: formData.title,
      description: formData.description || null,
      image_url: formData.image_url || null,
      valid_from: formData.valid_from || null,
      valid_until: formData.valid_until || null,
      is_active: formData.is_active,
      sort_order: formData.sort_order,
    }

    setSaving(true)
    let result
    if (editingId) {
      result = await updatePromotion(editingId, promotionData)
    } else {
      result = await createPromotion(promotionData)
    }
    setSaving(false)

    if (result.error) {
      setError(result.error)
    } else {
      await loadPromotions()
      resetForm()
    }
  }

  function resetForm() {
    setFormData({
      title: '',
      description: '',
      image_url: '',
      valid_from: '',
      valid_until: '',
      is_active: true,
      sort_order: 0,
    })
    setEditingId(null)
  }

  function handleEdit(promotion: Promotion) {
    setEditingId(promotion.id)
    setFormData({
      title: promotion.title,
      description: promotion.description || '',
      image_url: promotion.image_url || '',
      valid_from: promotion.valid_from || '',
      valid_until: promotion.valid_until || '',
      is_active: promotion.is_active,
      sort_order: promotion.sort_order,
    })
    // No mobile o formulário fica acima da lista, mas fora da viewport quando
    // ela rola para encontrar o item — leva o foco até ele ao entrar em edição.
    formRef.current?.scrollIntoView?.({ behavior: 'smooth', block: 'start' })
  }

  function isExpired(promotion: Promotion) {
    if (!promotion.valid_until) return false
    return promotion.valid_until < new Date().toISOString().slice(0, 10)
  }

  async function handleDelete(id: string) {
    if (confirm('Tem certeza?')) {
      const { error } = await deletePromotion(id)
      if (error) {
        setError(error)
      } else {
        setPromotions(promotions.filter(p => p.id !== id))
      }
    }
  }

  if (loading) return <div className="text-forest-800">Carregando...</div>

  return (
    <div>
      <div className="flex items-center gap-3 mb-8">
        <Zap className="w-8 h-8 text-caramel-500" />
        <h1 className="text-3xl font-bold text-forest-800">Promoções</h1>
      </div>

      {error && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
          {error}
        </div>
      )}

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Formulário */}
        <div className="lg:col-span-1">
          <div ref={formRef} className="bg-white rounded-xl border border-sage-200 p-6 sticky top-6">
            <h2 className="text-lg font-bold text-forest-800 mb-4">
              {editingId ? 'Editar Promoção' : 'Nova Promoção'}
            </h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-forest-800 mb-1">Título</label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  required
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

              <ImageUploadField
                label="Imagem"
                value={formData.image_url}
                bucket="promotions"
                onChange={(url) => setFormData({ ...formData, image_url: url })}
                onError={setError}
              />

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-forest-800 mb-1">Válido de</label>
                  <input
                    type="date"
                    value={formData.valid_from}
                    onChange={(e) => setFormData({ ...formData, valid_from: e.target.value })}
                    className="w-full px-3 py-2 border border-sage-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-caramel-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-forest-800 mb-1">Até</label>
                  <input
                    type="date"
                    value={formData.valid_until}
                    onChange={(e) => setFormData({ ...formData, valid_until: e.target.value })}
                    className="w-full px-3 py-2 border border-sage-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-caramel-500"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="promo-sort-order" className="block text-sm font-medium text-forest-800 mb-1">Ordem de exibição</label>
                <input
                  id="promo-sort-order"
                  type="number"
                  value={formData.sort_order}
                  onChange={(e) => setFormData({ ...formData, sort_order: parseInt(e.target.value) || 0 })}
                  className="w-full px-3 py-2 border border-sage-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-caramel-500"
                />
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
                  disabled={saving}
                  className="flex-1 px-4 py-2 bg-caramel-500 text-white rounded-lg hover:bg-caramel-600 transition-colors font-medium disabled:opacity-50"
                >
                  {saving ? 'Salvando...' : editingId ? 'Atualizar' : 'Criar'}
                </button>
                {editingId && (
                  <button
                    type="button"
                    onClick={resetForm}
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
          {promotions.length === 0 ? (
            <div className="bg-white rounded-lg border border-dashed border-sage-300 p-8 text-center text-sm text-sage-600">
              Nenhuma promoção cadastrada ainda. Use o formulário ao lado para adicionar a primeira.
            </div>
          ) : (
            <div className="space-y-3">
              {promotions.map((promotion) => {
                const expired = isExpired(promotion)
                return (
                  <div
                    key={promotion.id}
                    className={`bg-white rounded-lg border p-4 transition-colors ${
                      editingId === promotion.id ? 'border-caramel-500 ring-1 ring-caramel-500' : 'border-sage-200'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-4">
                      {promotion.image_url && (
                        /* eslint-disable-next-line @next/next/no-img-element */
                        <img
                          src={promotion.image_url}
                          alt={promotion.title}
                          className="w-16 h-16 rounded object-cover shrink-0"
                        />
                      )}
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <h3 className="font-semibold text-forest-800">{promotion.title}</h3>
                          {!promotion.is_active && <span className="text-xs bg-red-100 text-red-700 px-2 py-1 rounded">Inativa</span>}
                          {promotion.is_active && expired && <span className="text-xs bg-yellow-100 text-yellow-700 px-2 py-1 rounded">Expirada</span>}
                          {promotion.is_active && !expired && <span className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded">Ativa</span>}
                        </div>
                        {promotion.description && <p className="text-sm text-sage-600 mb-1">{promotion.description}</p>}
                        <div className="text-xs text-sage-600">
                          {promotion.valid_from || promotion.valid_until
                            ? `Válido: ${promotion.valid_from || '...'} a ${promotion.valid_until || '...'}`
                            : 'Sem data de validade'}
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleEdit(promotion)}
                          aria-label={`Editar promoção ${promotion.title}`}
                          className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(promotion.id)}
                          aria-label={`Excluir promoção ${promotion.title}`}
                          className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
