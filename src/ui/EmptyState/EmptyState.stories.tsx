import type { Meta, StoryObj } from '@storybook/react'
import { ButtonLink } from '../Button/Button'
import { EmptyState } from './EmptyState'
const meta = {
  title: 'UI/EmptyState',
  component: EmptyState,
  tags: ['autodocs'],
  args: {
    title: 'Your collection starts here',
    description: 'Add your first item to a shelf.',
  },
} satisfies Meta<typeof EmptyState>
export default meta
type Story = StoryObj<typeof meta>
export const Default: Story = {}
export const Compact: Story = {
  args: {
    title: 'Be the first to comment.',
    description: '',
    variant: 'compact',
  },
}
export const WithAction: Story = {
  args: {
    action: <ButtonLink to="/shelves/books/add">Add item</ButtonLink>,
  },
}
export const NoSearchResults: Story = {
  args: {
    title: 'No results found',
    description: 'Try another query or remove the filters.',
  },
}
