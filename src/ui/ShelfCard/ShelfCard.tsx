import type { Shelf } from '../../domain/types'
import { Link } from 'react-router-dom'
import { Button } from '../Button/Button'
import { Icon } from '../Icon/Icon'
import { Text } from '../Text/Text'
export function ShelfCard({
  shelf,
  itemCount,
  visual = false,
  onDelete,
}: {
  shelf: Shelf
  itemCount: number
  visual?: boolean
  onDelete?: () => void
}) {
  const countLabel = `${itemCount} ${itemCount === 1 ? 'item' : 'items'}`
  const card = (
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

  if (!onDelete) return card

  return (
    <div className="item-card-with-actions">
      {card}
      <div className="item-card-actions">
        <Button
          variant="secondary"
          className="item-delete"
          aria-label={`Delete shelf ${shelf.title}`}
          title="Delete shelf"
          onClick={onDelete}
        >
          <Icon name="trash" />
        </Button>
      </div>
    </div>
  )
}
