import { useId, useLayoutEffect, useRef, useState } from 'react'
import type { KeyboardEvent } from 'react'
import { Button } from '../Button/Button'
import { Icon } from '../Icon/Icon'
import { sortLabels } from '../SortSelect/sortLabels'
import type { SortOrder } from '../SortSelect/sortLabels'

export function SortMenu({ subject, orders, value, onChange }: {
  subject: string
  orders: readonly SortOrder[]
  value: SortOrder
  onChange: (order: SortOrder) => void
}) {
  const [open, setOpen] = useState(false)
  const root = useRef<HTMLDivElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)
  const menu = useRef<HTMLDivElement>(null)
  const menuId = useId()
  const label = `Sort ${subject}`

  useLayoutEffect(() => {
    const button = trigger.current
    const popup = menu.current
    if (!open || !button || !popup) return

    const reposition = () => {
      const anchor = button.getBoundingClientRect()
      const width = document.documentElement.clientWidth || window.innerWidth
      const height = document.documentElement.clientHeight || window.innerHeight
      const margin = 8
      const gap = 4
      const below = Math.max(0, height - anchor.bottom - gap - margin)
      const above = Math.max(0, anchor.top - gap - margin)
      const flip = popup.scrollHeight > below && above > below
      popup.style.maxHeight = `${Math.min(height - 2 * margin, flip ? above : below)}px`
      const top = flip ? anchor.top - gap - popup.offsetHeight : anchor.bottom + gap
      popup.style.top = `${Math.max(margin, Math.min(top, height - popup.offsetHeight - margin))}px`
      popup.style.left = `${Math.max(margin, Math.min(anchor.right - popup.offsetWidth, width - popup.offsetWidth - margin))}px`
    }
    function dismissOutside(event: PointerEvent) {
      if (event.target instanceof window.Node && !root.current?.contains(event.target)) setOpen(false)
    }

    reposition()
    popup.querySelector<HTMLButtonElement>('[aria-checked="true"]')?.focus()
    window.addEventListener('resize', reposition)
    window.addEventListener('scroll', reposition, true)
    document.addEventListener('pointerdown', dismissOutside)
    return () => {
      window.removeEventListener('resize', reposition)
      window.removeEventListener('scroll', reposition, true)
      document.removeEventListener('pointerdown', dismissOutside)
    }
  }, [open])

  function closeAndFocusTrigger() {
    trigger.current?.focus({ preventScroll: true })
    setOpen(false)
  }

  function handleMenuKey(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === 'Escape' || event.key === 'Tab') {
      if (event.key === 'Escape') event.preventDefault()
      closeAndFocusTrigger()
      return
    }
    const options = Array.from(event.currentTarget.querySelectorAll<HTMLButtonElement>('[role="menuitemradio"]'))
    const current = options.findIndex((option) => option === document.activeElement)
    let next: number
    switch (event.key) {
      case 'ArrowDown':
        next = (current + 1) % options.length
        break
      case 'ArrowUp':
        next = (current - 1 + options.length) % options.length
        break
      case 'Home':
        next = 0
        break
      case 'End':
        next = options.length - 1
        break
      default:
        return
    }
    event.preventDefault()
    options[next]?.focus()
  }

  return (
    <div className="sort-menu" ref={root} onBlur={(event) => {
      if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) setOpen(false)
    }}>
      <Button
        ref={trigger}
        variant="ghost"
        className="sort-menu-trigger"
        aria-label={label}
        title={label}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        onClick={() => setOpen((previous) => !previous)}
      >
        <Icon name="sort" />
      </Button>
      {open && (
        <div id={menuId} ref={menu} role="menu" aria-label={label} className="sort-menu-options" onKeyDown={handleMenuKey}>
          {orders.map((order) => (
            <Button
              key={order}
              variant="ghost"
              className="sort-menu-option"
              role="menuitemradio"
              aria-checked={value === order}
              tabIndex={-1}
              onClick={() => {
                onChange(order)
                closeAndFocusTrigger()
              }}
            >
              {sortLabels[order]}
              {value === order && <span className="sort-menu-check" aria-hidden="true">✓</span>}
            </Button>
          ))}
        </div>
      )}
    </div>
  )
}
