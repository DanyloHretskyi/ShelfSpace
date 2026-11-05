import type { Meta, StoryObj } from '@storybook/react'
import { expect, within } from '@storybook/test'
import { Input, Select, Textarea } from './Input'
const meta = {
  title: 'UI/Input',
  component: Input,
  tags: ['autodocs'],
  args: { label: 'Item name', placeholder: 'Enter a name' },
} satisfies Meta<typeof Input>
export default meta
type Story = StoryObj<typeof meta>
export const Default: Story = {}
export const Focus: Story = {
  play: async ({ canvasElement }) => {
    const input = within(canvasElement).getByRole('textbox')
    input.focus()
    await expect(input).toHaveFocus()
  },
}
export const Error: Story = {
  args: { error: 'This field is required.' },
  play: async ({ canvasElement }) => {
    const input = within(canvasElement).getByRole('textbox')
    await expect(input).toHaveAttribute('aria-invalid', 'true')
    await expect(input).toHaveAccessibleDescription('This field is required.')
  },
}
export const Disabled: Story = {
  args: { disabled: true, value: 'Disabled field' },
}
export const Multiline: Story = {
  render: () => (
    <Textarea label="Description" placeholder="The story of your find" />
  ),
}
export const MultilineError: Story = {
  render: () => <Textarea label="Description" error="Add a description." />,
}
export const MultilineDisabled: Story = {
  render: () => (
    <Textarea label="Description" disabled defaultValue="Item description" />
  ),
}
export const MultilineFocus: Story = {
  render: () => <Textarea label="Description" />,
  play: async ({ canvasElement }) => {
    const input = within(canvasElement).getByRole('textbox')
    input.focus()
    await expect(input).toHaveFocus()
  },
}
export const SelectionFocus: Story = {
  render: () => (
    <Select label="Category">
      <option>Books & Comics</option>
    </Select>
  ),
  play: async ({ canvasElement }) => {
    const select = within(canvasElement).getByRole('combobox')
    select.focus()
    await expect(select).toHaveFocus()
  },
}
export const Selection: Story = {
  render: () => (
    <Select label="Category">
      <option>Books & Comics</option>
      <option>Memorabilia</option>
    </Select>
  ),
}
export const SelectionError: Story = {
  render: () => (
    <Select label="Category" error="Select a category.">
      <option value="">Select a category</option>
    </Select>
  ),
}
export const SelectionDisabled: Story = {
  render: () => (
    <Select label="Category" disabled>
      <option>Books & Comics</option>
    </Select>
  ),
}
