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
  onMove: (direction: 'left' | 'right') => void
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
        aria-label={`Move ${name} left`}
        title="Move left"
        onClick={() => onMove('left')}
      >
        ←
      </Button>
      <Button
        variant="ghost"
        disabled={last || busy}
        aria-label={`Move ${name} right`}
        title="Move right"
        onClick={() => onMove('right')}
      >
        →
      </Button>
    </div>
  )
}
