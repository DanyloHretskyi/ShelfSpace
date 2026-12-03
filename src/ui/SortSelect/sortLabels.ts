export const sortLabels = {
  newest: 'Newest first',
  oldest: 'Oldest first',
  'name-asc': 'Name A–Z',
  'name-desc': 'Name Z–A',
  'most-items': 'Most items',
  'most-followers': 'Most followers',
}

export type SortOrder = keyof typeof sortLabels
