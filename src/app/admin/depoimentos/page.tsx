/* eslint-disable @typescript-eslint/no-explicit-any */
'use client'

import { useEffect, useRef, useState } from 'react'
import { MessageSquare, Trash2, Edit2 } from 'lucide-react'
import { getTestimonials, createTestimonial, updateTestimonial, deleteTestimonial, getServices } from '@/lib/admin/actions'
import ImageUploadField from '@/components/admin/ImageUploadField'
import type { Testimonial, Service } from '@/types/domain'
  
type TestimonialFormat = 'texto' | 'captura'

export default function DepoimentosPage() {
  const [testimonials, setTestimonials] = useState<Testimonial[]>([])
  const [services, setServices] = useState<Service[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [format, setFormat] = useState<TestimonialFormat>('texto')
  const formRef = useRef<HTMLDivElement>(null)

  const [formData, setFormData] = useState({
    customer_name: '',
    body: '',
    screenshot_url: '',
    rating: 5,
    service_id: '',
    is_published: false,
    sort_order: 0,
  })

  useEffect(() => {
    loadData()
  }, [])

  async function loadData() {
    setLoading(true)
    const [testimonialsResult, servicesResult] = await Promise.all([
      getTestimonials(),
      getServices(),
    ])
    if (testimonialsResult.error) setError(testimonialsResult.error)
    if (servicesResult.error) setError(servicesResult.error)
    setTestimonials(testimonialsResult.data)
    setServices(servicesResult.data)
    setLoading(false)
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)

    if (format === 'captura' && !formData.screenshot_url) {
      setError('Envie a captura de tela antes de salvar.')
      return
    }
    if (format === 'texto' && !formData.body.trim()) {
      setError('Escreva o texto do depoimento antes de salvar.')
      return
    }

    const testimonialData = {
      customer_name: formData.customer_name,
      body: format === 'texto' ? formData.body : null,
      screenshot_url: format === 'captura' ? formData.screenshot_url : null,
      rating: format === 'texto' ? formData.rating : null,
      service_id: formData.service_id || null,
      is_published: formData.is_published,
      sort_order: formData.sort_order,
    }

    setSaving(true)
    let result
    if (editingId) {
      result = await updateTestimonial(editingId, testimonialData)
    } else {
      result = await createTestimonial(testimonialData as any)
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
      customer_name: '',
      body: '',
      screenshot_url: '',
      rating: 5,
      service_id: '',
      is_published: false,
      sort_order: 0,
    })
    setFormat('texto')
    setEditingId(null)
  }

  function handleEdit(testimonial: Testimonial) {
    setEditingId(testimonial.id)
    setFormat(testimonial.screenshot_url ? 'captura' : 'texto')
    setFormData({
      customer_name: testimonial.customer_name,
      body: testimonial.body || '',
      screenshot_url: testimonial.screenshot_url || '',
      rating: testimonial.rating || 5,
      service_id: testimonial.service_id || '',
      is_published: testimonial.is_published,
      sort_order: testimonial.sort_order,
    })
    // No mobile o formulário fica acima da lista, mas fora da viewport quando
    // ela rola para encontrar o item — leva o foco até ele ao entrar em edição.
    formRef.current?.scrollIntoView?.({ behavior: 'smooth', block: 'start' })
  }

  function serviceName(serviceId: string | null) {
    if (!serviceId) return null
    return services.find(s => s.id === serviceId)?.name || null
  }

  async function handleDelete(id: string) {
    if (confirm('Tem certeza?')) {
      const { error } = await deleteTestimonial(id)
      if (error) {
        setError(error)
      } else {
        setTestimonials(testimonials.filter(t => t.id !== id))
      }
    }
  }

  if (loading) return <div className="text-forest-800">Carregando...</div>

  return (
    <div>
      <div className="flex items-center gap-3 mb-8">
        <MessageSquare className="w-8 h-8 text-caramel-500" />
        <h1 className="text-3xl font-bold text-forest-800">Depoimentos</h1>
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
              {editingId ? 'Editar Depoimento' : 'Novo Depoimento'}
            </h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label htmlFor="testimonial-customer-name" className="block text-sm font-medium text-forest-800 mb-1">
                  Nome do Cliente{format === 'captura' && ' (para sua referência interna — não aparece sobre a captura)'}
                </label>
                <input
                  id="testimonial-customer-name"
                  type="text"
                  value={formData.customer_name}
                  onChange={(e) => setFormData({ ...formData, customer_name: e.target.value })}
                  required
                  className="w-full px-3 py-2 border border-sage-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-caramel-500"
                />
              </div>

              <div>
                <span className="block text-sm font-medium text-forest-800 mb-1">Formato</span>
                <div className="flex gap-2" role="radiogroup" aria-label="Formato do depoimento">
                  <button
                    type="button"
                    onClick={() => setFormat('texto')}
                    aria-pressed={format === 'texto'}
                    className={`flex-1 px-3 py-2 rounded-lg text-sm font-medium border transition-colors ${
                      format === 'texto'
                        ? 'bg-caramel-500 text-white border-caramel-500'
                        : 'bg-white text-forest-800 border-sage-200'
                    }`}
                  >
                    Texto + Estrela
                  </button>
                  <button
                    type="button"
                    onClick={() => setFormat('captura')}
                    aria-pressed={format === 'captura'}
                    className={`flex-1 px-3 py-2 rounded-lg text-sm font-medium border transition-colors ${
                      format === 'captura'
                        ? 'bg-caramel-500 text-white border-caramel-500'
                        : 'bg-white text-forest-800 border-sage-200'
                    }`}
                  >
                    Captura de tela
                  </button>
                </div>
              </div>

              {format === 'texto' ? (
                <>
                  <div>
                    <label className="block text-sm font-medium text-forest-800 mb-1">Depoimento</label>
                    <textarea
                      value={formData.body}
                      onChange={(e) => setFormData({ ...formData, body: e.target.value })}
                      required
                      rows={4}
                      className="w-full px-3 py-2 border border-sage-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-caramel-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-forest-800 mb-1">Avaliação</label>
                    <select
                      value={formData.rating}
                      onChange={(e) => setFormData({ ...formData, rating: parseInt(e.target.value) })}
                      className="w-full px-3 py-2 border border-sage-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-caramel-500"
                    >
                      <option value={5}>5 estrelas</option>
                      <option value={4}>4 estrelas</option>
                      <option value={3}>3 estrelas</option>
                      <option value={2}>2 estrelas</option>
                      <option value={1}>1 estrela</option>
                    </select>
                  </div>
                </>
              ) : (
                <ImageUploadField
                  label="Captura de tela do WhatsApp"
                  value={formData.screenshot_url}
                  bucket="testimonials"
                  onChange={(url) => setFormData({ ...formData, screenshot_url: url })}
                  onError={setError}
                />
              )}

              <div>
                <label className="block text-sm font-medium text-forest-800 mb-1">Serviço (opcional)</label>
                <select
                  value={formData.service_id}
                  onChange={(e) => setFormData({ ...formData, service_id: e.target.value })}
                  className="w-full px-3 py-2 border border-sage-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-caramel-500"
                >
                  <option value="">-- Nenhum --</option>
                  {services.map(s => (
                    <option key={s.id} value={s.id}>{s.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="testimonial-sort-order" className="block text-sm font-medium text-forest-800 mb-1">Ordem de exibição</label>
                <input
                  id="testimonial-sort-order"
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
                    checked={formData.is_published}
                    onChange={(e) => setFormData({ ...formData, is_published: e.target.checked })}
                    className="rounded"
                  />
                  <span className="text-sm font-medium text-forest-800">Publicado no site</span>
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
          {testimonials.length === 0 ? (
            <div className="bg-white rounded-lg border border-dashed border-sage-300 p-8 text-center text-sm text-sage-600">
              Nenhum depoimento cadastrado ainda. Use o formulário ao lado para adicionar o primeiro.
            </div>
          ) : (
            <div className="space-y-3">
              {testimonials.map((testimonial) => (
                <div
                  key={testimonial.id}
                  className={`bg-white rounded-lg border p-4 transition-colors ${
                    editingId === testimonial.id ? 'border-caramel-500 ring-1 ring-caramel-500' : 'border-sage-200'
                  }`}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-xs text-sage-500">#{testimonial.sort_order}</span>
                        <h3 className="font-semibold text-forest-800">{testimonial.customer_name}</h3>
                        {testimonial.is_published ? (
                          <span className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded">Publicado</span>
                        ) : (
                          <span className="text-xs bg-sand-200 text-forest-800 px-2 py-1 rounded">Rascunho</span>
                        )}
                      </div>
                      {testimonial.screenshot_url ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={testimonial.screenshot_url}
                          alt={`Captura de tela do depoimento de ${testimonial.customer_name}`}
                          className="mb-2 max-h-32 rounded-lg object-cover"
                        />
                      ) : (
                        <>
                          <p className="text-sm text-sage-700 mb-2">{testimonial.body}</p>
                          <div className="flex gap-3 text-xs text-sage-600">
                            <span>{'⭐'.repeat(testimonial.rating || 5)}</span>
                            {serviceName(testimonial.service_id) && <span>· {serviceName(testimonial.service_id)}</span>}
                          </div>
                        </>
                      )}
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleEdit(testimonial)}
                        aria-label={`Editar depoimento de ${testimonial.customer_name}`}
                        className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(testimonial.id)}
                        aria-label={`Excluir depoimento de ${testimonial.customer_name}`}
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
