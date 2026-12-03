import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react'
import { expect, userEvent, within } from '@storybook/test'
import { CategorySelect } from './CategorySelect'

const meta = {
  title: 'UI/CategorySelect',
  component: CategorySelect,
  tags: ['autodocs'],
  args: { label: 'Category', value: '', required: true, onChange: () => {} },
  render: function Render(args) {
    const [value, setValue] = useState(args.value)
    return <CategorySelect {...args} value={value} onChange={setValue} />
  },
} satisfies Meta<typeof CategorySelect>
export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
export const Open: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await userEvent.click(canvas.getByRole('combobox', { name: 'Category' }))
    const options = within(canvas.getByRole('listbox'))
    await expect(options.getAllByRole('group')).toHaveLength(6)
    await expect(options.getAllByRole('option')).toHaveLength(26)
    await expect(options.queryByRole('option', { name: 'Media' })).not.toBeInTheDocument()
  },
}
export const Filtered: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await userEvent.type(canvas.getByRole('combobox'), 'tech')
    const options = within(canvas.getByRole('listbox'))
    await expect(options.queryByRole('group')).not.toBeInTheDocument()
    await expect(options.getAllByRole('option')).toHaveLength(2)
    await expect(options.getByRole('option', { name: 'Tech & Gadgets' })).toBeVisible()
    await expect(options.getByRole('option', { name: 'Retro Tech' })).toBeVisible()
  },
}
export const Selected: Story = {
  args: { value: 'Trading Cards' },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const input = canvas.getByRole('combobox')
    await userEvent.tab()
    await expect(input).toHaveFocus()
    await userEvent.keyboard('{ArrowDown}tech{ArrowDown}{Enter}')
    await expect(input).toHaveValue('Retro Tech')
    await expect(input).toHaveAttribute('aria-expanded', 'false')
    await userEvent.keyboard('{ArrowUp}{Escape}')
    await expect(input).toHaveValue('Retro Tech')
    await expect(input).toHaveFocus()
  },
}
export const AllCategories: Story = {
  args: { required: false, value: 'Cameras' },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const input = canvas.getByRole('combobox')
    await userEvent.click(input)
    await userEvent.click(canvas.getByRole('option', { name: 'All categories' }))
    await expect(input).toHaveValue('All categories')
    await expect(input).toHaveAttribute('aria-expanded', 'false')
  },
}
export const Disabled: Story = { args: { value: 'Vinyl & Music', disabled: true } }
