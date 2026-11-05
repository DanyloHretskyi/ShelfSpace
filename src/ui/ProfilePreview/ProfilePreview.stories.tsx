import type { Meta, StoryObj } from '@storybook/react'
import { ProfilePreview } from './ProfilePreview'
const meta = {
  title: 'UI/ProfilePreview',
  component: ProfilePreview,
  tags: ['autodocs'],
  args: { name: 'Viktor Shchur', caption: '128 followers' },
} satisfies Meta<typeof ProfilePreview>
export default meta
type Story = StoryObj<typeof meta>
export const Default: Story = {}
export const ProfileHeader: Story = { args: { large: true } }
export const Linked: Story = { args: { to: '/users/olena' } }
