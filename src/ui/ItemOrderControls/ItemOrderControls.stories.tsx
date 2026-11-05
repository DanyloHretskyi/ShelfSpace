import type { Meta, StoryObj } from '@storybook/react'
import { expect, fn, userEvent, within } from '@storybook/test'
import { ItemOrderControls } from './ItemOrderControls'
const meta = {
  title: 'UI/ItemOrderControls',
  component: ItemOrderControls,
  tags: ['autodocs'],
  args: {
    itemId: 'hobbit',
    name: 'The Hobbit',
    first: false,
    last: false,
    onMove: fn(),
  },
} satisfies Meta<typeof ItemOrderControls>
export default meta
type Story = StoryObj<typeof meta>
export const Default: Story = {
  play: async ({ canvasElement, args }) => {
    await userEvent.click(
      within(canvasElement).getByRole('button', { name: 'Move The Hobbit up' }),
    )
    await expect(args.onMove).toHaveBeenCalledWith('up')
  },
}
export const FirstItem: Story = { args: { first: true } }
export const LastItem: Story = { args: { last: true } }
export const OnlyItem: Story = { args: { first: true, last: true } }
export const Loading: Story = { args: { busy: true } }
