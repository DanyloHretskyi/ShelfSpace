import type { Meta, StoryObj } from '@storybook/react'
import { expect, userEvent, within } from '@storybook/test'
import { ResultGroup } from './ResultGroup'
import { SortSelect } from '../SortSelect/SortSelect'
import { Text } from '../Text/Text'

const meta = {
  title: 'UI/ResultGroup',
  component: ResultGroup,
  tags: ['autodocs'],
  args: {
    title: 'Items',
    count: 9,
    children: <Text>Loaded search results stay mounted when collapsed.</Text>,
  },
} satisfies Meta<typeof ResultGroup>
export default meta
type Story = StoryObj<typeof meta>
export const Expanded: Story = {
  play: async ({ canvasElement }) => {
    await expect(
      within(canvasElement).getByRole('button', { name: 'Items (9)' }),
    ).toHaveAttribute('aria-expanded', 'true')
  },
}
export const Collapsed: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await userEvent.click(canvas.getByRole('button', { name: 'Items (9)' }))
    await expect(
      canvas.getByRole('button', { name: 'Items (9)' }),
    ).toHaveAttribute('aria-expanded', 'false')
    await expect(
      canvas.getByText('Loaded search results stay mounted when collapsed.'),
    ).not.toBeVisible()
  },
}
export const KeyboardToggle: Story = {
  play: async ({ canvasElement }) => {
    const button = within(canvasElement).getByRole('button', {
      name: 'Items (9)',
    })
    button.focus()
    await userEvent.keyboard('{Enter}')
    await expect(button).toHaveAttribute('aria-expanded', 'false')
    await userEvent.keyboard('{Enter}')
    await expect(button).toHaveAttribute('aria-expanded', 'true')
  },
}
export const Empty: Story = {
  args: { count: 0, children: <Text muted>No items match this search.</Text> },
}

export const WithSort: Story = {
  args: { action: (
    <SortSelect subject="items" orders={['newest', 'oldest', 'name-asc', 'name-desc']} value="newest" onChange={() => {}} />
  ) },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const toggle = canvas.getByRole('button', { name: 'Items (9)' })
    const sort = canvas.getByRole('combobox', { name: 'Sort items' })
    await userEvent.click(toggle)
    await expect(sort).toBeVisible()
    await expect(toggle).toHaveAttribute('aria-expanded', 'false')
  },
}
