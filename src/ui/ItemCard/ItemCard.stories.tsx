import type { Meta, StoryObj } from '@storybook/react'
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
