import { Button, ButtonLink } from '../Button/Button'
import { Icon } from '../Icon/Icon'

export interface ItemActionButtonsProps {
  editTo: string
  onDelete: () => void
  deleteDisabled?: boolean
  itemName?: string
}

export function ItemActionButtons({
  editTo,
  onDelete,
  deleteDisabled,
  itemName = 'item',
}: ItemActionButtonsProps) {
  return (
    <>
      <ButtonLink
        variant="secondary"
        to={editTo}
        aria-label={`Edit ${itemName}`}
        title="Edit item"
      >
        <Icon name="edit" />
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
      </Button>
    </>
  )
}
