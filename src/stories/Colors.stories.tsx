import type { Meta, StoryObj } from '@storybook/react'
import { Text } from '../ui'
const meta = { title: 'Foundations/Colors' } satisfies Meta
export default meta
const tokens = [
  'color-primary',
  'color-primary-hover',
  'color-secondary',
  'color-neutral',
  'color-bg',
  'color-surface',
  'color-surface-raised',
  'color-border',
  'color-text',
  'color-text-muted',
  'color-on-primary',
  'color-success',
  'color-error',
  'color-warning',
]
const primitives = [
  'ink-950',
  'ink-900',
  'ink-800',
  'ink-700',
  'ink-500',
  'ink-300',
  'ink-100',
  'gold-300',
  'gold-400',
  'gold-500',
  'gold-600',
  'gold-700',
  'bronze-400',
  'green-400',
  'red-400',
  'amber-400',
]
function Swatches({ names }: { names: string[] }) {
  return (
    <div className="grid">
      {names.map((name) => (
        <div className="panel stack-small" key={name}>
          <div
            style={{
              height: 64,
              background: `var(--${name})`,
              border: '1px solid var(--color-border)',
            }}
          />
          <Text variant="caption">--{name}</Text>
        </div>
      ))}
    </div>
  )
}
export const Semantic: StoryObj = {
  render: () => (
    <div className="stack">
      <Text variant="h1">Semantic colors</Text>
      <Swatches names={tokens} />
    </div>
  ),
}
export const Primitives: StoryObj = {
  render: () => (
    <div className="stack">
      <Text variant="h1">Primitive palette</Text>
      <Swatches names={primitives} />
    </div>
  ),
}
