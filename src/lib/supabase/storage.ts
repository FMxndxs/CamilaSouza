import { createClient } from './browser'

// ponytail: só a defesa client-side (UX + friction contra o caso ingênuo de
// renomear extensão); a garantia real precisa vir das policies do bucket no
// Supabase, fora deste repo e não auditáveis por aqui.
const ALLOWED_MIME_TO_EXT: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
}
const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024 // 5MB

/**
 * Upload an image file to Supabase Storage
 * @param file - The file to upload
 * @param bucket - Storage bucket name (e.g. 'before-after', 'promotions')
 * @param folder - Optional folder path within the bucket
 * @returns The public URL of the uploaded image
 */
export async function uploadImage(
  file: File,
  bucket = 'admin-images',
  folder = ''
): Promise<string> {
  const ext = ALLOWED_MIME_TO_EXT[file.type]
  if (!ext) {
    throw new Error('Tipo de arquivo não permitido. Envie uma imagem JPEG, PNG ou WebP.')
  }
  if (file.size > MAX_FILE_SIZE_BYTES) {
    throw new Error('Arquivo muito grande. O tamanho máximo é 5MB.')
  }

  const supabase = createClient()
  const fileName = `${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`
  const path = folder ? `${folder}/${fileName}` : fileName

  const { error } = await supabase.storage.from(bucket).upload(path, file, {
    cacheControl: '3600',
    upsert: false,
  })

  if (error) throw error

  const { data } = supabase.storage.from(bucket).getPublicUrl(path)
  return data.publicUrl
}
