'use client'

import { useId, useState } from 'react'
import { uploadImage } from '@/lib/supabase/storage'

interface ImageUploadFieldProps {
  label: string
  value: string
  bucket: string
  onChange: (url: string) => void
  onError?: (message: string) => void
}

/**
 * Dropzone de upload que mostra a imagem já associada ao item (preview),
 * em vez de só um texto de confirmação — sem isto, editar um item existente
 * não deixava claro qual foto seria substituída (I-B23).
 */
export default function ImageUploadField({ label, value, bucket, onChange, onError }: ImageUploadFieldProps) {
  const inputId = useId()
  const [uploading, setUploading] = useState(false)

  async function handleUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return

    setUploading(true)
    try {
      const url = await uploadImage(file, bucket)
      onChange(url)
    } catch (err) {
      onError?.(err instanceof Error ? err.message : 'Erro ao fazer upload')
    } finally {
      setUploading(false)
    }
  }

  return (
    <div>
      <label htmlFor={inputId} className="block text-sm font-medium text-forest-800 mb-2">
        {label}
      </label>
      <div className="border-2 border-dashed border-sage-300 rounded-lg p-3 text-center hover:border-caramel-500 transition-colors">
        <input
          type="file"
          accept="image/*"
          onChange={handleUpload}
          disabled={uploading}
          className="hidden"
          id={inputId}
          aria-label={label}
        />
        {value ? (
          <label htmlFor={inputId} className="cursor-pointer block space-y-2">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={value}
              alt={label}
              className="mx-auto max-h-32 rounded-lg object-cover"
            />
            <span className="text-sm text-caramel-600 font-medium block">
              {uploading ? 'Enviando...' : 'Trocar imagem'}
            </span>
          </label>
        ) : (
          <label htmlFor={inputId} className="cursor-pointer block py-3">
            <span className="text-sm text-sage-600">
              {uploading ? 'Enviando...' : 'Clique para upload'}
            </span>
          </label>
        )}
      </div>
    </div>
  )
}
