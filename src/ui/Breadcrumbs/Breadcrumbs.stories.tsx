import type { Meta, StoryObj } from '@storybook/react'
import { expect, within } from '@storybook/test'
import { Breadcrumbs } from './Breadcrumbs'

const meta = {
  title: 'UI/Breadcrumbs',
  component: Breadcrumbs,
  tags: ['autodocs'],
  args: {
    ancestors: [{ label: 'Viktor Shchur', to: '/profile?tab=shelves' }],
    current: 'Stories on paper',
  },
} satisfies Meta<typeof Breadcrumbs>

export default meta
type Story = StoryObj<typeof meta>

export const Shelf: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const trail = within(canvas.getByRole('navigation', { name: 'Breadcrumb' }))
    await expect(trail.getByRole('link', { name: 'Viktor Shchur' })).toHaveAttribute(
      'href',
      '/profile?tab=shelves',
    )
    await expect(trail.getByText('Stories on paper')).toHaveAttribute(
      'aria-current',
      'page',
    )
  },
}

export const Item: Story = {
  args: {
    ancestors: [
      { label: 'Viktor Shchur', to: '/profile' },
      { label: 'Stories on paper', to: '/shelves/books' },
    ],
    current: 'The Hobbit. Illustrated edition',
  },
}
