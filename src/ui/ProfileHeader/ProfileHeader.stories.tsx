import type { Meta, StoryObj } from '@storybook/react'
import { ProfileHeader } from './ProfileHeader'
import { Button, ButtonLink } from '../Button/Button'
const meta = {
  title: 'UI/ProfileHeader',
  component: ProfileHeader,
  tags: ['autodocs'],
  args: {
    user: {
      id: 'demo',
      name: 'Viktor Shchur',
      email: 'demo@shelfspace.app',
      avatarUrl: '',
      bio: 'Collecting things with a story.',
      interests: ['Books', 'Vinyl'],
      followerCount: 128,
    },
    shelfCount: 3,
    itemCount: 12,
  },
} satisfies Meta<typeof ProfileHeader>
export default meta
type Story = StoryObj<typeof meta>
export const OwnProfile: Story = {
  args: {
    action: (
      <ButtonLink to="/profile/edit" variant="secondary">
        Edit profile
      </ButtonLink>
    ),
  },
}
export const OtherProfile: Story = { args: { action: <Button>Follow</Button> } }
export const Following: Story = {
  args: {
    action: (
      <Button variant="secondary" aria-pressed>
        Following
      </Button>
    ),
  },
}
export const EmptyCollection: Story = { args: { shelfCount: 0, itemCount: 0 } }
