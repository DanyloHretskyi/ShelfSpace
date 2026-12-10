import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react'
import { expect, fn, userEvent, within } from '@storybook/test'
import { CategorySelect } from '../CategorySelect/CategorySelect'
import { SortSelect } from './SortSelect'

const meta = {
  title: 'UI/SortSelect',
  component: SortSelect,
  tags: ['autodocs'],
  args: {
    subject: 'items',
    orders: ['newest', 'oldest', 'name-asc', 'name-desc'],
    value: 'newest',
    onChange: fn(),
  },
  render: function Render(args) {
    const [order, setOrder] = useState(args.value)
    return <SortSelect {...args} value={order} onChange={(selected) => {
      setOrder(selected)
      args.onChange(selected)
    }} />
  },
} satisfies Meta<typeof SortSelect>

export default meta
type Story = StoryObj<typeof meta>

export const Items: Story = {
  play: async ({ canvasElement, args }) => {
    const sort = within(canvasElement).getByRole('combobox', { name: 'Sort items' })
    await expect(sort).toHaveValue('newest')
    await userEvent.selectOptions(sort, 'name-desc')
    await expect(sort).toHaveValue('name-desc')
    await expect(args.onChange).toHaveBeenCalledWith('name-desc')
  },
}

export const Shelves: Story = {
  args: { subject: 'shelves', orders: ['newest', 'oldest', 'name-asc', 'name-desc', 'most-items'] },
}

export const Collectors: Story = {
  args: { subject: 'collectors', orders: ['name-asc', 'name-desc', 'most-followers'], value: 'name-asc' },
}

export const SearchFilterTypography: Story = {
  args: { subject: 'search results' },
  render: (args) => (
    <div className="panel filters" style={{ gridTemplateColumns: 'repeat(2, minmax(0, 1fr))' }}>
      <CategorySelect label="Category" value="" onChange={fn()} />
      <SortSelect {...args} />
    </div>
  ),
}
