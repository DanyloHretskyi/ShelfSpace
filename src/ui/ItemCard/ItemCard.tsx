import type { Item } from '../../domain/types'
import { useId } from 'react'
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
export interface ItemCardProps {
  item: Item
  ownerName: string
  saved?: boolean
  visual?: boolean
  actions?: ItemCardActions
  counts?: { commentCount: number; reactionCount: number }
  bookmark?: { onToggle: () => void; busy?: boolean }
}

export function ItemCard({
  item,
  ownerName,
  saved = false,
  visual = false,
  actions,
  counts,
  bookmark,
}: ItemCardProps) {
  const countsId = useId()
  const showSaved = saved && !bookmark
  const owner = (
    <Text variant="caption" muted>
      {ownerName}
    </Text>
  )
  const countDisplay = counts && (
    <div
      className={`item-card-counts${visual ? ' visual-card-counts' : ''}`}
      id={countsId}
    >
      {([
        { icon: 'comment', count: counts.commentCount, label: 'comment' },
        { icon: 'heart', count: counts.reactionCount, label: 'like' },
      ] as const).map(({ icon, count, label }) => {
        const description = `${count} ${label}${count === 1 ? '' : 's'}`
        return (
          <span key={icon} role="img" aria-label={description} title={description}>
            <Icon name={icon} />
            {count}
          </span>
        )
      })}
    </div>
  )
  const card = (
    <Link
      className={`card${visual ? ' visual-card' : ''}${counts && !visual ? ' item-card-with-counts' : ''}`}
      to={`/items/${item.id}`}
      aria-label={`${item.name} — ${item.category}, by ${ownerName}${saved ? ', saved' : ''}`}
      aria-describedby={counts ? countsId : undefined}
    >
      <img
        className="card-image"
        src={item.imageUrl}
        alt={item.name}
        loading="lazy"
      />
      {visual && showSaved && (
        <span className="visual-card-bookmark">
          <Icon name="bookmark" filled />
        </span>
      )}
      <div className="card-body">
        {!visual && (
          <div className="card-bottom">
            <Tag>{item.category}</Tag>
            {showSaved && (
              <span className="card-saved">
                <Icon name="bookmark" filled />
                <Text variant="caption">Saved</Text>
              </span>
            )}
          </div>
        )}
        <Text variant="h3">{item.name}</Text>
        {counts ? (
          <div className="item-card-footer">
            {(!visual || saved) && owner}
            {countDisplay}
          </div>
        ) : (!visual || saved) && owner}
      </div>
    </Link>
  )

  if (!actions && !bookmark) return card

  return (
    <div className="item-card-with-actions">
      {card}
      <div
        className="item-card-actions"
        role="group"
        aria-label={`Actions for ${item.name}`}
      >
        {actions && (
          <>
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
          </>
        )}
        {bookmark && (
          <Button
            variant="secondary"
            aria-label={`Save ${item.name}`}
            aria-pressed={saved}
            aria-disabled={bookmark.busy || undefined}
            title={saved ? 'Remove from Saved' : 'Save item'}
            onClick={bookmark.busy ? undefined : bookmark.onToggle}
          >
            <Icon name="bookmark" filled={saved} />
          </Button>
        )}
      </div>
    </div>
  )
}
