import { Button } from '../Button/Button'
export function ItemOrderControls({
  name,
  first,
  last,
  busy,
  onMove,
}: {
  name: string
  first: boolean
  last: boolean
  busy?: boolean
  onMove: (direction: 'up' | 'down') => void
}) {
  return (
    <div
      className="item-order-controls"
      role="group"
      aria-label={`Organize ${name}`}
    >
      <Button
        variant="ghost"
        disabled={first || busy}
        aria-label={`Move ${name} up`}
        title="Move up"
        onClick={() => onMove('up')}
      >
        ↑
      </Button>
      <Button
        variant="ghost"
        disabled={last || busy}
        aria-label={`Move ${name} down`}
        title="Move down"
        onClick={() => onMove('down')}
      >
        ↓
      </Button>
    </div>
  )
}
