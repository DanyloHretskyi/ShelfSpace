import type { Meta, StoryObj } from '@storybook/react'
import { storyShelf } from '../../stories/fixtures'
import { ShelfCard } from './ShelfCard'
const meta = {
  title: 'UI/ShelfCard',
  component: ShelfCard,
  tags: ['autodocs'],
  args: { shelf: storyShelf, itemCount: 12 },
  decorators: [
    (Story) => (
      <div style={{ maxWidth: 320 }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof ShelfCard>
export default meta
type Story = StoryObj<typeof meta>
export const Default: Story = {}
export const Empty: Story = { args: { itemCount: 0 } }
export const VisualGrid: Story = { args: { visual: true } }
