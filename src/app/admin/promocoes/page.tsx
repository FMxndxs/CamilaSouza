/* eslint-disable @typescript-eslint/no-explicit-any */
'use client'

import { useEffect, useState } from 'react'
import { Zap, Trash2, Edit2 } from 'lucide-react'
import { getPromotions, createPromotion, updatePromotion, deletePromotion } from '@/lib/admin/actions'
import { uploadImage } from '@/lib/supabase/storage'

export default function PromocoesPage() {
  const [promotions, setPromotions] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [uploading, setUploading] = useState(false)

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    image_url: '',
    valid_from: '',
    valid_until: '',
    is_active: true,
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

  async function handleImageUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return

    setUploading(true)
    try {
      const url = await uploadImage(file, 'promotions')
      setFormData({ ...formData, image_url: url })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao fazer upload')
    } finally {
      setUploading(false)
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)

    const promotionData = {
      title: formData.title,
      description: formData.description || null,
      image_url: formData.image_url || null,
      valid_from: formData.valid_from || null,
      valid_until: formData.valid_until || null,
      is_active: formData.is_active,
    }

    let result
    if (editingId) {
      result = await updatePromotion(editingId, promotionData)
    } else {
      result = await createPromotion(promotionData)
    }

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
    })
    setEditingId(null)
  }

  function handleEdit(promotion: any) {
    setEditingId(promotion.id)
    setFormData({
      title: promotion.title,
      description: promotion.description || '',
      image_url: promotion.image_url || '',
      valid_from: promotion.valid_from || '',
      valid_until: promotion.valid_until || '',
      is_active: promotion.is_active,
    })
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
          <div className="bg-white rounded-xl border border-sage-200 p-6 sticky top-6">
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

              <div>
                <label className="block text-sm font-medium text-forest-800 mb-2">Imagem</label>
                <div className="border-2 border-dashed border-sage-300 rounded-lg p-4 text-center cursor-pointer hover:border-caramel-500 transition-colors">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    disabled={uploading}
                    className="hidden"
                    id="upload-promo-image"
                  />
                  <label htmlFor="upload-promo-image" className="cursor-pointer block">
                    {formData.image_url ? (
                      <div className="text-sm text-green-600 font-medium">Imagem carregada ✓</div>
                    ) : (
                      <div className="text-sm text-sage-600">Clique para upload</div>
                    )}
                  </label>
                </div>
              </div>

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
                  disabled={uploading}
                  className="flex-1 px-4 py-2 bg-caramel-500 text-white rounded-lg hover:bg-caramel-600 transition-colors font-medium disabled:opacity-50"
                >
                  {editingId ? 'Atualizar' : 'Criar'}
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
          <div className="space-y-3">
            {promotions.map((promotion) => (
              <div key={promotion.id} className="bg-white rounded-lg border border-sage-200 p-4">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="font-semibold text-forest-800">{promotion.title}</h3>
                      {!promotion.is_active && <span className="text-xs bg-red-100 text-red-700 px-2 py-1 rounded">Inativo</span>}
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
                      className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(promotion.id)}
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
