export const CATEGORY_GROUPS = [
  { label: 'Media', options: ['Books & Comics', 'Vinyl & Music', 'Movies & Media', 'Video Games'] },
  { label: 'Collectibles', options: [
    'Trading Cards', 'Coins & Currency', 'Stamps', 'Figures & Collectibles', 'Memorabilia', 'Sports Collectibles',
  ] },
  { label: 'Hobbies', options: ['Board Games', 'Plush & Toys', 'Miniatures', 'Models & Kits'] },
  { label: 'Art & Technology', options: ['Art & Prints', 'Photography', 'Cameras', 'Tech & Gadgets', 'Retro Tech'] },
  { label: 'Style', options: ['Fashion', 'Sneakers', 'Watches', 'Jewelry'] },
  { label: 'Other', options: ['Antiques & Vintage', 'Nature & Specimens', 'Other'] },
] as const

export const CATEGORIES: readonly string[] = CATEGORY_GROUPS.flatMap<string>(({ options }) => options)

const categoryNames = new Map(CATEGORIES.map((category) => [category.toLowerCase(), category]))
const formerNames = new Map([
  ['coins', 'Coins & Currency'],
  ['games', 'Video Games'],
  ['tech', 'Tech & Gadgets'],
])

export function resolveCategory(value: string) {
  const name = value.trim().toLowerCase()
  return categoryNames.get(name) ?? formerNames.get(name)
}
