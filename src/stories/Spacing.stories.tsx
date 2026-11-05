import type { Meta, StoryObj } from '@storybook/react'
import { Text } from '../ui'
const meta = { title: 'Foundations/Spacing' } satisfies Meta
export default meta
export const Scale: StoryObj = {
  render: () => (
    <div className="stack">
      <Text variant="h1">4 px spacing scale</Text>
      {Array.from({ length: 8 }, (_, i) => (
        <div className="row" key={i}>
          <Text variant="caption">
            --space-{i + 1} · {(i + 1) * 4} px
          </Text>
          <div
            style={{
              width: `var(--space-${i + 1})`,
              height: 24,
              background: 'var(--color-primary)',
            }}
          />
        </div>
      ))}
      <div className="row">
        {['sm', 'md', 'lg'].map((r) => (
          <div
            className="panel"
            key={r}
            style={{ borderRadius: `var(--radius-${r})` }}
          >
            <Text variant="caption">radius-{r}</Text>
          </div>
        ))}
      </div>
      <div className="panel" style={{ boxShadow: 'var(--shadow-sm)' }}>
        <Text>Border: 1px · Shadow: soft</Text>
      </div>
    </div>
  ),
}
