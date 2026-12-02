import type { Meta, StoryObj } from '@storybook/react'
import { expect, fn, userEvent, within } from '@storybook/test'
import { CollectorCard } from './CollectorCard'

const meta = {
  title: 'UI/CollectorCard',
  component: CollectorCard,
  args: {
    name: 'Sofia Melnyk',
    caption: '3 followers',
    to: '/users/sofia',
  },
  decorators: [
    (Story) => (
      <div style={{ maxWidth: 320 }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof CollectorCard>
export default meta
type Story = StoryObj<typeof meta>

export const Follow: Story = {
  args: { follow: { following: false, onToggle: fn() } },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement)
    await userEvent.click(canvas.getByRole('button', { name: 'Follow Sofia Melnyk' }))
    await expect(args.follow?.onToggle).toHaveBeenCalledTimes(1)
  },
}
export const Following: Story = {
  args: { follow: { following: true, onToggle: fn() } },
}
export const OwnProfile: Story = { args: { to: '/profile' } }
