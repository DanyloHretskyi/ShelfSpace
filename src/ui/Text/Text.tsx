import type { ReactNode } from 'react'
export function Text({
  variant = 'body',
  muted = false,
  children,
  id,
}: {
  variant?: 'h1' | 'h2' | 'h3' | 'body' | 'caption'
  muted?: boolean
  children: ReactNode
  id?: string
}) {
  const Element =
    variant === 'caption' ? 'span' : variant === 'body' ? 'p' : variant
  return (
    <Element id={id} className={`text-${variant}${muted ? ' text-muted' : ''}`}>
      {children}
    </Element>
  )
}
