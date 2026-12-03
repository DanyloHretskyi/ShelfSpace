import { useEffect, useId, useRef, useState } from 'react'
import { Button } from '../Button/Button'
import { Icon } from '../Icon/Icon'
import { ItemActionButtons } from '../ItemActionButtons/ItemActionButtons'
import type { ItemCardActions } from './ItemCard'

export function ItemOwnerActions({ itemName, actions }: {
  itemName: string
  actions: ItemCardActions
}) {
  const [open, setOpen] = useState(false)
  const id = useId()
  const root = useRef<HTMLDivElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)
  const options = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    options.current?.querySelector('a')?.focus({ preventScroll: true })
    function dismissOutside(event: PointerEvent) {
      if (event.target instanceof window.Node && !root.current?.contains(event.target)) setOpen(false)
    }
    document.addEventListener('pointerdown', dismissOutside)
    return () => document.removeEventListener('pointerdown', dismissOutside)
  }, [open])

  function close() {
    if (!open) return
    trigger.current?.focus({ preventScroll: true })
    setOpen(false)
  }

  return (
    <div
      ref={root}
      className="item-owner-actions"
      data-open={open || undefined}
      onBlur={(event) => {
        if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) setOpen(false)
      }}
      onKeyDown={(event) => {
        if (event.key === 'Escape' && open) {
          event.preventDefault()
          event.stopPropagation()
          close()
        }
      }}
    >
      <Button
        ref={trigger}
        variant="secondary"
        className="item-owner-actions-trigger"
        aria-label={`Item actions for ${itemName}`}
        title="Item actions"
        aria-controls={id}
        aria-expanded={open}
        onClick={() => setOpen((previous) => !previous)}
      >
        <Icon name="more" />
      </Button>
      <div id={id} ref={options} className="item-owner-actions-options">
        <ItemActionButtons
          {...actions}
          itemName={itemName}
          showLabels
          onEdit={close}
          onDelete={() => {
            close()
            actions.onDelete()
          }}
        />
      </div>
    </div>
  )
}
