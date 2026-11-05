import type { Meta, StoryObj } from '@storybook/react'
import { Text } from '../ui'
const meta = { title: 'Foundations/Typography' } satisfies Meta
export default meta
export const Scale: StoryObj = {
  render: () => (
    <div className="stack">
      <Text variant="h1">H1 · Stories from your collections · 32/40</Text>
      <Text variant="h2">H2 · Favorite finds · 24/32</Text>
      <Text variant="h3">H3 · Stories on paper · 18/24</Text>
      <Text>Body · Source Sans 3 · 16/24</Text>
      <Text variant="caption" muted>
        Caption · Items in collection: 12 · 13/18
      </Text>
    </div>
  ),
}
