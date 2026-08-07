const mockUpload = jest.fn().mockResolvedValue({ error: null })
const mockGetPublicUrl = jest.fn().mockReturnValue({ data: { publicUrl: 'https://example.com/x.jpg' } })

jest.mock('@/lib/supabase/browser', () => ({
  createClient: () => ({
    storage: {
      from: () => ({
        upload: (...args: unknown[]) => mockUpload(...args),
        getPublicUrl: (...args: unknown[]) => mockGetPublicUrl(...args),
      }),
    },
  }),
}))

import { uploadImage } from '@/lib/supabase/storage'

function makeFile(name: string, type: string, sizeBytes: number): File {
  const blob = new Blob([new Uint8Array(sizeBytes)], { type })
  return new File([blob], name, { type })
}

describe('uploadImage validates MIME type and size before uploading', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  it('accepts a valid jpeg under the size limit', async () => {
    const file = makeFile('foto.jpg', 'image/jpeg', 1024)
    await expect(uploadImage(file, 'before-after')).resolves.toBe('https://example.com/x.jpg')
    expect(mockUpload).toHaveBeenCalled()
  })

  it('rejects a disallowed MIME type (e.g. an executable renamed to .jpg)', async () => {
    const file = makeFile('malware.jpg', 'application/x-msdownload', 1024)
    await expect(uploadImage(file, 'before-after')).rejects.toThrow(/tipo de arquivo/i)
    expect(mockUpload).not.toHaveBeenCalled()
  })

  it('rejects a file over the size limit', async () => {
    const file = makeFile('grande.jpg', 'image/jpeg', 6 * 1024 * 1024)
    await expect(uploadImage(file, 'before-after')).rejects.toThrow(/tamanho|grande/i)
    expect(mockUpload).not.toHaveBeenCalled()
  })

  it('derives the storage extension from the validated MIME type, not the user-supplied filename', async () => {
    const file = makeFile('foto.png.exe', 'image/png', 1024)
    await uploadImage(file, 'before-after')
    const path = mockUpload.mock.calls[0][0] as string
    expect(path.endsWith('.png')).toBe(true)
  })
})
