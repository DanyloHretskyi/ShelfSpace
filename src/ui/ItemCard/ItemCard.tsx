import type { Item } from '../../domain/types'
import { Link } from 'react-router-dom'
import { Icon } from '../Icon/Icon'
import { Text } from '../Text/Text'
import { Tag } from '../Tag/Tag'
export function ItemCard({
  item,
  ownerName,
  saved = false,
  visual = false,
}: {
  item: Item
  ownerName: string
  saved?: boolean
  visual?: boolean
}) {
  return (
    <Link
      className={`card${visual ? ' visual-card' : ''}`}
      to={`/items/${item.id}`}
      aria-label={`${item.name} — ${item.category}, by ${ownerName}${saved ? ', saved' : ''}`}
    >
      <img
        className="card-image"
        src={item.imageUrl}
        alt={item.name}
        loading="lazy"
      />
      <div className="card-body">
        {!visual && (
          <div className="card-bottom">
            <Tag>{item.category}</Tag>
            {saved && (
              <span className="card-saved">
                <Icon name="bookmark" filled />
                <Text variant="caption">Saved</Text>
              </span>
            )}
          </div>
        )}
        <Text variant="h3">{item.name}</Text>
        {!visual && (
          <Text variant="caption" muted>
            {ownerName}
          </Text>
        )}
      </div>
    </Link>
  )
}
