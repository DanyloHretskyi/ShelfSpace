import type { Meta, StoryObj } from '@storybook/react'
import { fn } from '@storybook/test'
import { storyItem } from '../../stories/fixtures'
import { ItemCard } from './ItemCard'
const meta = {
  title: 'UI/ItemCard',
  component: ItemCard,
  tags: ['autodocs'],
  args: { item: storyItem, ownerName: 'Viktor Shchur' },
  decorators: [
    (Story) => (
      <div style={{ maxWidth: 320 }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof ItemCard>
export default meta
type Story = StoryObj<typeof meta>
export const Default: Story = {}
export const Saved: Story = { args: { saved: true } }
export const VisualGrid: Story = { args: { visual: true } }
export const SavedVisualGrid: Story = { args: { visual: true, saved: true } }
export const SearchResult: Story = {
  args: {
    counts: { commentCount: 2, reactionCount: 5 },
    bookmark: { onToggle: fn() },
  },
}
export const WithActions: Story = {
  args: {
    visual: true,
    counts: { commentCount: 2, reactionCount: 5 },
    actions: { editTo: `/items/${storyItem.id}/edit`, onDelete: fn() },
  },
}
