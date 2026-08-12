'use client'

import { useEffect, useRef, useState } from 'react'
import { Image, Trash2, Edit2 } from 'lucide-react'
import {
  getBeforeAfter,  
  createBeforeAfter,
  updateBeforeAfter,
  deleteBeforeAfter,
  getServices,
} from '@/lib/admin/actions'
import ImageUploadField from '@/components/admin/ImageUploadField'
import { BEFORE_AFTER_PLACEHOLDERS } from '@/lib/content/beforeAfterPlaceholders'
import type { BeforeAfterItem, Service } from '@/types/domain'

export default function AntesDepoisPage() {
  const [items, setItems] = useState<BeforeAfterItem[]>([])
  const [services, setServices] = useState<Service[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [editingId, setEditingId] = useState<string | null>(null)
  const formRef = useRef<HTMLDivElement>(null)

  const [formData, setFormData] = useState({
    service_id: '',
    image_before: '',
    image_after: '',
    caption: '',
    session_label: '',
    consent_signed: false,
    consent_date: '',
    is_published: false,
  })

  useEffect(() => {
    loadData()
  }, [])

  async function loadData() {
    setLoading(true)
    const [itemsResult, servicesResult] = await Promise.all([
      getBeforeAfter(),
      getServices(),
    ])
    if (itemsResult.error) setError(itemsResult.error)
    if (servicesResult.error) setError(servicesResult.error)
    setItems(itemsResult.data)
    setServices(servicesResult.data)
    setLoading(false)
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)

    if (!formData.image_before || !formData.image_after) {
      setError('Ambas as imagens são obrigatórias')
      return
    }

    const itemData = {
      service_id: formData.service_id || null,
      image_before: formData.image_before,
      image_after: formData.image_after,
      caption: formData.caption || null,
      session_label: formData.session_label || null,
      consent_signed: formData.consent_signed,
      consent_date: formData.consent_date || null,
      is_published: formData.is_published,
    }

    setSaving(true)
    let result
    if (editingId) {
      result = await updateBeforeAfter(editingId, itemData)
    } else {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      result = await createBeforeAfter(itemData as any)
    }
    setSaving(false)

    if (result.error) {
      setError(result.error)
    } else {
      await loadData()
      resetForm()
    }
  }

  function resetForm() {
    setFormData({
      service_id: '',
      image_before: '',
      image_after: '',
      caption: '',
      session_label: '',
      consent_signed: false,
      consent_date: '',
      is_published: false,
    })
    setEditingId(null)
  }

  function handleEdit(item: BeforeAfterItem) {
    setEditingId(item.id)
    setFormData({
      service_id: item.service_id || '',
      image_before: item.image_before,
      image_after: item.image_after,
      caption: item.caption || '',
      session_label: item.session_label || '',
      consent_signed: item.consent_signed,
      consent_date: item.consent_date || '',
      is_published: item.is_published,
    })
    // No mobile o formulário fica acima da lista, mas fora da viewport quando
    // ela rola para encontrar o item — leva o foco até ele ao entrar em edição.
    formRef.current?.scrollIntoView?.({ behavior: 'smooth', block: 'start' })
  }

  async function handleDelete(id: string) {
    if (confirm('Tem certeza?')) {
      const { error } = await deleteBeforeAfter(id)
      if (error) {
        setError(error)
      } else {
        setItems(items.filter(i => i.id !== id))
      }
    }
  }

  // CRITICAL: is_published can only be true if consent_signed AND consent_date are both set
  const canPublish = formData.consent_signed && !!formData.consent_date

  if (loading) return <div className="text-forest-800">Carregando...</div>

  return (
    <div>
      <div className="flex items-center gap-3 mb-8">
        {/* eslint-disable-next-line jsx-a11y/alt-text */}
        <Image className="w-8 h-8 text-caramel-500" aria-hidden="true" />
        <h1 className="text-3xl font-bold text-forest-800">Antes & Depois</h1>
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
              {editingId ? 'Editar Item' : 'Novo Item'}
            </h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-forest-800 mb-1">Serviço (opcional)</label>
                <select
                  value={formData.service_id}
                  onChange={(e) => setFormData({ ...formData, service_id: e.target.value })}
                  className="w-full px-3 py-2 border border-sage-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-caramel-500"
                >
                  <option value="">-- Nenhum --</option>
                  {services.filter(s => s.is_active).map(s => (
                    <option key={s.id} value={s.id}>{s.name}</option>
                  ))}
                </select>
              </div>

              <ImageUploadField
                label="Foto Antes"
                value={formData.image_before}
                bucket="before-after"
                onChange={(url) => setFormData({ ...formData, image_before: url })}
                onError={setError}
              />

              <ImageUploadField
                label="Foto Depois"
                value={formData.image_after}
                bucket="before-after"
                onChange={(url) => setFormData({ ...formData, image_after: url })}
                onError={setError}
              />

              <div>
                <label className="block text-sm font-medium text-forest-800 mb-1">Caption</label>
                <textarea
                  value={formData.caption}
                  onChange={(e) => setFormData({ ...formData, caption: e.target.value })}
                  rows={2}
                  className="w-full px-3 py-2 border border-sage-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-caramel-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-forest-800 mb-1">Sessão (ex: 1ª, Final)</label>
                <input
                  type="text"
                  value={formData.session_label}
                  onChange={(e) => setFormData({ ...formData, session_label: e.target.value })}
                  className="w-full px-3 py-2 border border-sage-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-caramel-500"
                />
              </div>

              {/* CRÍTICO: Consentimento e gating de publicação */}
              <div className="border-t border-sage-200 pt-4">
                <h3 className="text-sm font-semibold text-forest-800 mb-3">Consentimento (obrigatório para publicar)</h3>

                <div className="mb-3">
                  <label className="flex items-center gap-2 cursor-pointer p-2 rounded hover:bg-sand-100 transition-colors">
                    <input
                      type="checkbox"
                      checked={formData.consent_signed}
                      onChange={(e) => setFormData({ ...formData, consent_signed: e.target.checked })}
                      className="rounded"
                    />
                    <span className="text-sm font-medium text-forest-800">Consentimento assinado</span>
                  </label>
                </div>

                <div className="mb-3">
                  <label className="block text-sm font-medium text-forest-800 mb-1">Data do consentimento</label>
                  <input
                    type="date"
                    value={formData.consent_date}
                    onChange={(e) => setFormData({ ...formData, consent_date: e.target.value })}
                    className="w-full px-3 py-2 border border-sage-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-caramel-500"
                  />
                </div>

                {/* CRITICAL: Disabled unless both conditions are met */}
                <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg mb-3">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formData.is_published}
                      onChange={(e) => setFormData({ ...formData, is_published: e.target.checked })}
                      disabled={!canPublish}
                      className="rounded disabled:opacity-50 disabled:cursor-not-allowed"
                      data-testid="publish-checkbox"
                    />
                    <span className={`text-sm font-medium ${canPublish ? 'text-forest-800' : 'text-sage-500'}`}>
                      Publicar na galeria
                    </span>
                  </label>
                  {!canPublish && (
                    <p className="text-xs text-blue-700 mt-2">
                      Para publicar, marque o consentimento e insira a data
                    </p>
                  )}
                </div>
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
          {items.length === 0 && (
            <div className="mb-6">
              <h2 className="text-sm font-semibold text-forest-800 mb-1">Hoje no site (provisório)</h2>
              <p className="text-xs text-sage-600 mb-3">
                Nenhum caso real foi cadastrado ainda, então o site exibe estas 2 fotos
                provisórias do acervo. Elas serão substituídas automaticamente assim que você
                publicar o primeiro item real com consentimento abaixo.
              </p>
              <div className="grid sm:grid-cols-2 gap-4">
                {BEFORE_AFTER_PLACEHOLDERS.map((placeholder) => (
                  <div key={placeholder.id} className="bg-white rounded-lg border border-dashed border-sage-300 p-3">
                    <div className="flex gap-2">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={placeholder.image_before} alt={`${placeholder.session_label} — antes`} className="w-1/2 rounded object-cover aspect-square" />
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={placeholder.image_after} alt={`${placeholder.session_label} — depois`} className="w-1/2 rounded object-cover aspect-square" />
                    </div>
                    <p className="text-xs text-sage-600 mt-2">{placeholder.caption}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {items.length === 0 ? (
            <div className="bg-white rounded-lg border border-dashed border-sage-300 p-8 text-center text-sm text-sage-600">
              Nenhum item de Antes & Depois cadastrado ainda. Use o formulário ao lado para adicionar o primeiro.
            </div>
          ) : (
            <div className="space-y-3">
              {items.map((item) => (
                <div
                  key={item.id}
                  className={`bg-white rounded-lg border p-4 transition-colors ${
                    editingId === item.id ? 'border-caramel-500 ring-1 ring-caramel-500' : 'border-sage-200'
                  }`}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex gap-2 shrink-0">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={item.image_before} alt="Antes" className="w-16 h-16 rounded object-cover" />
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={item.image_after} alt="Depois" className="w-16 h-16 rounded object-cover" />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        {item.is_published && <span className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded">Publicado</span>}
                        {!item.consent_signed && <span className="text-xs bg-yellow-100 text-yellow-700 px-2 py-1 rounded">Sem Consentimento</span>}
                      </div>
                      {item.caption && <p className="text-sm text-forest-800 mb-1">{item.caption}</p>}
                      {item.session_label && <p className="text-xs text-sage-600">Sessão: {item.session_label}</p>}
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleEdit(item)}
                        aria-label={`Editar item ${item.session_label || item.id}`}
                        className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(item.id)}
                        aria-label={`Excluir item ${item.session_label || item.id}`}
                        className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
