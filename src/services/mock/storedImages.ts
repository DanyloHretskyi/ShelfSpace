import type { MockState, StoredImage } from './mockState'

export class StoredImages {
  private urls = new Map<string, { image: Exclude<StoredImage, string>; url: string }>()

  store(value: string): StoredImage {
    if (value.startsWith('blob:')) {
      const entry = [...this.urls.values()].find(({ url }) => url === value)
      if (!entry) throw new Error('This image is unavailable. Please upload it again.')
      return entry.image
    }
    if (!value.startsWith('data:')) return value

    const image = /^data:(image\/(?:png|jpeg|webp));base64,([a-z0-9+/=]+)$/i.exec(value)
    if (!image) throw new Error('Choose a JPG, PNG, or WebP image.')
    const bytes = Uint8Array.from(atob(image[2]), (char) => char.charCodeAt(0))
    return { id: crypto.randomUUID(), blob: new Blob([bytes], { type: image[1] }) }
  }

  url(image: StoredImage): string {
    if (typeof image === 'string') return image
    const existing = this.urls.get(image.id)
    if (existing) return existing.url
    const url = URL.createObjectURL(image.blob)
    this.urls.set(image.id, { image, url })
    return url
  }

  prune(state: MockState) {
    const live = new Set<string>()
    const images = [
      ...state.items.map((item) => item.imageUrl),
      ...state.users.map((user) => user.avatarUrl),
      ...state.shelves.map((shelf) => shelf.customCover),
    ]
    for (const image of images) {
      if (image && typeof image !== 'string') live.add(image.id)
    }
    for (const [id, { url }] of this.urls) {
      if (live.has(id)) continue
      URL.revokeObjectURL(url)
      this.urls.delete(id)
    }
  }
}
