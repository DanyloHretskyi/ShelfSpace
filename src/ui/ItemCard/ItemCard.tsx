import type { Item } from '../../domain/types'
import { Link } from 'react-router-dom'
import { Button, ButtonLink } from '../Button/Button'
import { Icon } from '../Icon/Icon'
import { Text } from '../Text/Text'
import { Tag } from '../Tag/Tag'

export interface ItemCardActions {
  editTo: string
  onDelete: () => void
  deleteDisabled?: boolean
}

export function ItemCard({
  item,
  ownerName,
  saved = false,
  visual = false,
  actions,
}: {
  item: Item
  ownerName: string
  saved?: boolean
  visual?: boolean
  actions?: ItemCardActions
}) {
  const card = (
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
      {visual && saved && (
        <span className="visual-card-bookmark">
          <Icon name="bookmark" filled />
        </span>
      )}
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
        {(!visual || saved) && (
          <Text variant="caption" muted>
            {ownerName}
          </Text>
        )}
      </div>
    </Link>
  )

  if (!actions) return card

  return (
    <div className="item-card-with-actions">
      {card}
      <div
        className="item-card-actions"
        role="group"
        aria-label={`Actions for ${item.name}`}
      >
        <ButtonLink
          variant="secondary"
          to={actions.editTo}
          aria-label={`Edit ${item.name}`}
          title="Edit item"
        >
          <Icon name="edit" />
        </ButtonLink>
        <Button
          variant="secondary"
          className="item-delete"
          disabled={actions.deleteDisabled}
          aria-label={`Delete ${item.name}`}
          title="Delete item"
          onClick={actions.onDelete}
        >
          <Icon name="trash" />
        </Button>
      </div>
    </div>
  )
}
