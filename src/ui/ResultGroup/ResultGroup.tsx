import { useId, useState } from 'react'
import type { ReactNode } from 'react'
import { Button } from '../Button/Button'

export function ResultGroup({
  title,
  count,
  children,
}: {
  title: string
  count: number
  children: ReactNode
}) {
  const [expanded, setExpanded] = useState(true)
  const contentId = useId()
  return (
    <section className="result-group stack-small">
      <h2>
        <Button
          variant="ghost"
          className="result-group-toggle"
          aria-expanded={expanded}
          aria-controls={contentId}
          onClick={() => setExpanded((previous) => !previous)}
        >
          {title} ({count}){' '}
          <span aria-hidden="true">{expanded ? '▾' : '▸'}</span>
        </Button>
      </h2>
      <div id={contentId} hidden={!expanded}>
        {children}
      </div>
    </section>
  )
}
