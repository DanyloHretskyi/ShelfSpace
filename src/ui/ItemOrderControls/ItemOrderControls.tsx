import { useRef, useState } from 'react'
import { Button } from '../Button/Button'

export function ItemOrderControls({
  name,
  position,
  total,
  busy,
  onMove,
  onPositionDraft,
}: {
  name: string
  position: number
  total: number
  busy?: boolean
  onMove: (move: 'up' | 'down' | number) => void
  onPositionDraft?: (position: number | null) => void
}) {
  const [draft, setDraft] = useState<string | null>(null)
  const dirty = useRef(false)

  function clearDraft() {
    dirty.current = false
    setDraft(null)
    onPositionDraft?.(null)
  }

  const isChangedPosition = (next: number) =>
    Number.isInteger(next) && next >= 1 && next <= total && next !== position

  function commit(next: number) {
    if (!dirty.current) return
    clearDraft()
    if (!busy && isChangedPosition(next)) onMove(next)
  }

  return (
    <div
      className="item-order-controls"
      role="group"
      aria-label={`Organize ${name}`}
    >
      <Button
        variant="ghost"
        disabled={position === 1 || busy}
        aria-label={`Move ${name} left`}
        title="Move left"
        onClick={() => onMove('up')}
      >
        ←
      </Button>
      <input
        className="control"
        type="number"
        inputMode="numeric"
        min={1}
        max={total}
        step={1}
        aria-label={`Position of ${name}`}
        readOnly={busy}
        value={draft ?? position}
        onFocus={(event) => event.currentTarget.select()}
        onChange={(event) => {
          dirty.current = true
          setDraft(event.target.value)
          const next = event.currentTarget.valueAsNumber
          onPositionDraft?.(isChangedPosition(next) ? next : null)
        }}
        onBlur={(event) => commit(event.currentTarget.valueAsNumber)}
        onKeyDown={(event) => {
          if (event.key === 'Enter' && !event.nativeEvent.isComposing) {
            event.preventDefault()
            commit(event.currentTarget.valueAsNumber)
          } else if (event.key === 'Escape' && dirty.current) {
            event.preventDefault()
            event.stopPropagation()
            clearDraft()
          }
        }}
      />
      <Button
        variant="ghost"
        disabled={position === total || busy}
        aria-label={`Move ${name} right`}
        title="Move right"
        onClick={() => onMove('down')}
      >
        →
      </Button>
    </div>
  )
}
