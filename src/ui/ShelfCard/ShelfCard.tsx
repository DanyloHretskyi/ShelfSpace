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
  const countLabel = `${itemCount} ${itemCount === 1 ? 'item' : 'items'}`
  return (
    <Link
      className={`card${visual ? ' visual-card' : ''}`}
      to={`/shelves/${shelf.id}`}
      aria-label={`${shelf.title}, ${countLabel}`}
    >
      <img className="card-image" src={shelf.coverUrl} alt="" loading="lazy" />
      <div className="card-body shelf-card-caption">
        <Text variant="h3">{shelf.title}</Text>
        <span className="shelf-card-count" aria-hidden="true">{itemCount}</span>
      </div>
    </Link>
  )

}
