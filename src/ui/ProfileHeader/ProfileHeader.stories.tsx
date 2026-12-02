import type { Meta, StoryObj } from '@storybook/react'
import { expect, within } from '@storybook/test'
import { ProfileHeader } from './ProfileHeader'
import { Button, ButtonLink } from '../Button/Button'
const user = {
  id: 'demo',
  name: 'Viktor Shchur',
  email: 'demo@shelfspace.app',
  avatarUrl: '',
  bio: 'Collecting things with a story.',
  interests: ['Books', 'Vinyl'],
  followerCount: 128,
}
const meta = {
  title: 'UI/ProfileHeader',
  component: ProfileHeader,
  tags: ['autodocs'],
  args: {
    user,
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
export const MobileOwnProfile: Story = {
  args: OwnProfile.args,
  parameters: { viewport: { defaultViewport: 'mobile1' } },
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
export const EmptyCollection: Story = {
  args: {
    user: { ...user, bio: '', interests: [], followerCount: 0 },
    shelfCount: 0,
    itemCount: 0,
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await expect(canvas.getByRole('img', { name: user.name })).toHaveStyle({
      width: '64px',
      height: '64px',
    })
    await expect(
      canvas.queryByText('A new collection begins here.'),
    ).not.toBeInTheDocument()
  },
}

const longName = 'Oleksandr-Vsevolod Maksymovych Kovalchuk-Shevchenko'
const longInterest = 'AntiqueIllustratedEditionsAndFirstPrintingsFromPrivateCollections'

export const LongContent: Story = {
  args: {
    ...OwnProfile.args,
    user: {
      ...user,
      name: longName,
      bio: 'I collect illustrated books, vinyl pressings, and exhibition catalogues from the last century.',
      interests: [longInterest, 'Maps', 'Vinyl'],
    },
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await expect(canvas.getByRole('heading', { name: longName })).toBeVisible()
    await expect(canvas.getByText(longInterest)).toBeVisible()
    await expect(canvas.getByRole('link', { name: 'Edit profile' })).toBeVisible()
  },
}
