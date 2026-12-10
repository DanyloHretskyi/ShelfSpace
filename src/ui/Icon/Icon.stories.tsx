import type { Meta, StoryObj } from '@storybook/react'
import { Icon } from './Icon'
const meta = {
  title: 'UI/Icon',
  component: Icon,
  tags: ['autodocs'],
  args: { name: 'bookmark' },
  parameters: {
    docs: {
      description: {
        component:
          'Decorative SVG. The enclosing button or link must provide an accessible label and tooltip.',
      },
    },
  },
} satisfies Meta<typeof Icon>
export default meta
type Story = StoryObj<typeof meta>
export const Bookmark: Story = {}
export const BookmarkFilled: Story = { args: { name: 'bookmark', filled: true } }
export const Comment: Story = { args: { name: 'comment' } }
export const Heart: Story = { args: { name: 'heart' } }
export const Logout: Story = { args: { name: 'logout' } }
export const Search: Story = { args: { name: 'search' } }
export const Edit: Story = { args: { name: 'edit' } }
export const Trash: Story = { args: { name: 'trash' } }
export const UserPlus: Story = { args: { name: 'user-plus' } }
export const UserMinus: Story = { args: { name: 'user-minus' } }
export const Menu: Story = { args: { name: 'menu' } }
export const More: Story = { args: { name: 'more' } }
export const Close: Story = { args: { name: 'close' } }
export const Sort: Story = { args: { name: 'sort' } }
export const Reset: Story = { args: { name: 'reset' } }
