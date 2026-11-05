import type { Shelf } from '../../domain/types'
import { Link } from 'react-router-dom'
import { Text } from '../Text/Text'
export function ShelfCard({
  shelf,
  itemCount,
  visual = false,
}: {
  shelf: Shelf
  itemCount: number
  visual?: boolean
}) {
  return (
    <Link
      className={`card${visual ? ' visual-card' : ''}`}
      to={`/shelves/${shelf.id}`}
    >
      <img className="card-image" src={shelf.coverUrl} alt="" loading="lazy" />
      <div className="card-body">
        <Text variant="h3">{shelf.title}</Text>
        <Text variant="caption" muted>
          {itemCount ? `Items: ${itemCount}` : 'No items yet'}
        </Text>
      </div>
    </Link>
  )
}
