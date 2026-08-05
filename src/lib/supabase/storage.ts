import { createClient } from './browser'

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
  const supabase = createClient()
  const ext = file.name.split('.').pop()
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
