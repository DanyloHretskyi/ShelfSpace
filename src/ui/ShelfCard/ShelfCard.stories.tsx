import type { Meta, StoryObj } from '@storybook/react'
import { expect, within } from '@storybook/test'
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
  play: async ({ canvasElement, args }) => {
    const { shelf, itemCount } = args
    const countLabel = `${itemCount} ${itemCount === 1 ? 'item' : 'items'}`
    const card = within(canvasElement).getByRole('link', { name: `${shelf.title}, ${countLabel}` })
    await expect(within(canvasElement).queryByRole('button', { name: /Delete shelf/ })).not.toBeInTheDocument()
    const badge = within(card).getByText(String(itemCount))
    await expect(badge).toHaveClass('shelf-card-count')
    await expect(badge).toHaveAttribute('aria-hidden', 'true')
  },
} satisfies Meta<typeof ShelfCard>
export default meta
type Story = StoryObj<typeof meta>
export const Default: Story = { name: 'Multiple items' }
export const Empty: Story = { args: { itemCount: 0, visual: true } }
export const SingleItem: Story = { args: { itemCount: 1, visual: true } }
export const VisualGrid: Story = { args: { visual: true } }
export const Narrow: Story = {
  args: { visual: true, shelf: { ...storyShelf, title: 'Stories worth keeping' } },
  parameters: { viewport: { defaultViewport: 'mobile1' } },
  decorators: [(Story) => <div style={{ maxWidth: 120 }}><Story /></div>],
}
