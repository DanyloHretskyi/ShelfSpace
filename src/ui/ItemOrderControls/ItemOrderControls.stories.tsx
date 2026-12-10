import type { Meta, StoryObj } from '@storybook/react'
import { expect, fn, userEvent, within } from '@storybook/test'
import { ItemOrderControls } from './ItemOrderControls'
const meta = {
  title: 'UI/ItemOrderControls',
  component: ItemOrderControls,
  tags: ['autodocs'],
  args: {
    name: 'The Hobbit',
    position: 2,
    total: 3,
    onMove: fn(),
  },
} satisfies Meta<typeof ItemOrderControls>
export default meta
type Story = StoryObj<typeof meta>
export const Default: Story = {
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement)
    await userEvent.click(
      canvas.getByRole('button', { name: 'Move The Hobbit left' }),
    )
    await expect(args.onMove).toHaveBeenCalledWith('up')
    await userEvent.click(
      canvas.getByRole('button', { name: 'Move The Hobbit right' }),
    )
    await expect(args.onMove).toHaveBeenCalledWith('down')
  },
}
export const DirectEntry: Story = {
  args: { position: 5, total: 5, onMove: fn(), onPositionDraft: fn() },
  play: async ({ canvasElement, args }) => {
    const input = within(canvasElement).getByRole('spinbutton', { name: 'Position of The Hobbit' })
    await userEvent.clear(input)
    await userEvent.type(input, '0{Enter}')
    await expect(input).toHaveValue(5)
    await expect(args.onMove).not.toHaveBeenCalled()
    await userEvent.clear(input)
    await userEvent.type(input, '2{Enter}')
    await expect(args.onMove).toHaveBeenCalledTimes(1)
    await expect(args.onMove).toHaveBeenCalledWith(2)
    await userEvent.tab()
    await expect(args.onMove).toHaveBeenCalledTimes(1)
    await userEvent.clear(input)
    await userEvent.type(input, '3')
    await expect(args.onPositionDraft).toHaveBeenLastCalledWith(3)
    await userEvent.tab()
    await expect(args.onPositionDraft).toHaveBeenLastCalledWith(null)
    await expect(args.onMove).toHaveBeenCalledTimes(2)
    await expect(args.onMove).toHaveBeenLastCalledWith(3)
  },
}
export const FirstItem: Story = { args: { position: 1 } }
export const LastItem: Story = { args: { position: 3 } }
export const OnlyItem: Story = { args: { position: 1, total: 1 } }
export const Loading: Story = { args: { busy: true } }
