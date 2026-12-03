import type { Meta, StoryObj } from '@storybook/react'
import { expect, fn, within } from '@storybook/test'
import { storyItem } from '../../stories/fixtures'
import { ItemCard } from './ItemCard'
const meta = {
  title: 'UI/ItemCard',
  component: ItemCard,
  tags: ['autodocs'],
  args: { item: storyItem, ownerName: 'Viktor Shchur', counts: { commentCount: 0, reactionCount: 0 } },
  decorators: [
    (Story) => (
      <div style={{ maxWidth: 320 }}>
        <Story />
      </div>
    ),
  ],
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement)
    const { counts } = args
    if (counts) {
      const { commentCount, reactionCount } = counts
      await expect(canvas.getByRole('img', { name: `${commentCount} comment${commentCount === 1 ? '' : 's'}` })).toBeVisible()
      await expect(canvas.getByRole('img', { name: `${reactionCount} like${reactionCount === 1 ? '' : 's'}` })).toBeVisible()
    }
  },
} satisfies Meta<typeof ItemCard>
export default meta
type Story = StoryObj<typeof meta>
export const Default: Story = {}
export const Saved: Story = { args: { saved: true } }
export const VisualGrid: Story = { args: { visual: true } }
export const SavedVisualGrid: Story = {
  args: { visual: true, saved: true, counts: { commentCount: 2, reactionCount: 5 } },
}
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
