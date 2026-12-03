import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react'
import { expect, fn, userEvent, within } from '@storybook/test'
import { SortMenu } from './SortMenu'

const meta = {
  title: 'UI/SortMenu',
  component: SortMenu,
  tags: ['autodocs'],
  args: {
    subject: 'shelves',
    orders: ['newest', 'oldest', 'name-asc', 'name-desc', 'most-items'],
    value: 'newest',
    onChange: fn(),
  },
  render: function Render(args) {
    const [order, setOrder] = useState(args.value)
    return <SortMenu {...args} value={order} onChange={(selected) => {
      setOrder(selected)
      args.onChange(selected)
    }} />
  },
} satisfies Meta<typeof SortMenu>
export default meta
type Story = StoryObj<typeof meta>

export const Closed: Story = {}

export const Open: Story = {
  args: { value: 'most-items' },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await userEvent.click(canvas.getByRole('button', { name: 'Sort shelves' }))
    const menu = within(canvas.getByRole('menu', { name: 'Sort shelves' }))
    await expect(menu.getByRole('menuitemradio', { name: 'Most items', checked: true })).toHaveFocus()
  },
}

export const Keyboard: Story = {
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement)
    const trigger = canvas.getByRole('button', { name: 'Sort shelves' })
    trigger.focus()
    await userEvent.keyboard('{Enter}{ArrowDown}{Enter}')
    await expect(args.onChange).toHaveBeenCalledWith('oldest')
    await expect(trigger).toHaveFocus()
    await userEvent.keyboard(' ')
    await expect(canvas.getByRole('menuitemradio', { name: 'Oldest first', checked: true })).toHaveFocus()
    await userEvent.keyboard('{Escape}')
    await expect(trigger).toHaveFocus()
    await expect(trigger).toHaveAttribute('aria-expanded', 'false')
  },
}
