import type { Meta, StoryObj } from '@storybook/react'
import { expect, fn, userEvent, within } from '@storybook/test'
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
export const BrightImage: Story = {
  args: {
    visual: true,
    item: {
      ...storyItem,
      imageUrl: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAIAAACQd1PeAAAADElEQVR4nGP4//8/AAX+Av4N70a4AAAAAElFTkSuQmCC',
    },
  },
}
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

export const MobileActions: Story = {
  args: {
    visual: true,
    counts: { commentCount: 2, reactionCount: 5 },
    actions: { editTo: `/items/${storyItem.id}/edit`, onDelete: fn() },
  },
  parameters: { viewport: { defaultViewport: 'mobile1' } },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement)
    const trigger = canvas.getByRole('button', { name: `Item actions for ${storyItem.name}` })
    await expect(trigger).toHaveAttribute('aria-expanded', 'false')
    trigger.focus()
    await userEvent.keyboard('{Enter}')
    await expect(trigger).toHaveAttribute('aria-expanded', 'true')
    await expect(canvas.getByRole('link', { name: `Edit ${storyItem.name}` })).toHaveFocus()
    await userEvent.keyboard('{Escape}')
    await expect(trigger).toHaveFocus()
    await expect(trigger).toHaveAttribute('aria-expanded', 'false')
    await userEvent.click(trigger)
    await userEvent.click(canvas.getByRole('button', { name: `Delete ${storyItem.name}` }))
    await expect(args.actions?.onDelete).toHaveBeenCalledTimes(1)
    await expect(trigger).toHaveFocus()
    await expect(canvas.getByRole('img', { name: '2 comments' })).toBeVisible()
    await expect(canvas.getByRole('img', { name: '5 likes' })).toBeVisible()
  },
}
