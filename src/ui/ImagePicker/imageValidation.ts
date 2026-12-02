export function isUploadedImage(value: string): boolean {
  return value.startsWith('data:') || value.startsWith('blob:')
}

export function validateImage(value: string, required = true): string {
  const source = value.trim()
  if (!source) return required ? 'Upload an image or enter an image URL.' : ''
  if (
    /^data:image\/(png|jpeg|webp);base64,[a-z0-9+/=]+$/i.test(source) ||
    /^\/images\/[^\s]+$/.test(source)
  )
    return ''
  try {
    const url = new URL(source)
    if (['http:', 'https:', 'blob:'].includes(url.protocol)) return ''
  } catch {
    /* Report a usable validation message below. */
  }
  return 'Enter a valid http/https image URL or upload an image.'
}
