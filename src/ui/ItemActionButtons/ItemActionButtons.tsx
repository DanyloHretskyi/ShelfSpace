import { Button, ButtonLink } from '../Button/Button'
import { Icon } from '../Icon/Icon'

export interface ItemActionButtonsProps {
  editTo: string
  onEdit?: () => void
  onDelete: () => void
  deleteDisabled?: boolean
  itemName?: string
  showLabels?: boolean
}

export function ItemActionButtons({
  editTo,
  onEdit,
  onDelete,
  deleteDisabled,
  itemName = 'item',
  showLabels = false,
}: ItemActionButtonsProps) {
  return (
    <>
      <ButtonLink
        variant="secondary"
        to={editTo}
        aria-label={`Edit ${itemName}`}
        title="Edit item"
        onClick={onEdit}
      >
        <Icon name="edit" />
        {showLabels && <span className="item-owner-action-label">Edit</span>}
      </ButtonLink>
      <Button
        variant="secondary"
        className="item-delete"
        disabled={deleteDisabled}
        aria-label={`Delete ${itemName}`}
        title="Delete item"
        onClick={onDelete}
      >
        <Icon name="trash" />
        {showLabels && <span className="item-owner-action-label">Delete</span>}
      </Button>
    </>
  )
}
