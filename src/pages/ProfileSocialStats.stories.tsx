import { useState } from 'react'
import type { ComponentProps } from 'react'
import type { Meta, StoryObj } from '@storybook/react'
import { expect, fn, userEvent, within } from '@storybook/test'
import { ProfileSocialStats } from './ProfileSocialStats'

const collectors = [
  { id: 'sofia', name: 'Sofia Melnyk', avatarUrl: '' },
  { id: 'marko', name: 'Marko Lisovyi', avatarUrl: '' },
]

function SocialStatsPreview(props: ComponentProps<typeof ProfileSocialStats>) {
  const [view, setView] = useState(props.view)
  return (
    <ProfileSocialStats
      {...props}
      view={view}
      onToggle={(next) => {
        props.onToggle(next)
        setView((previous) => previous === next ? null : next)
      }}
    />
  )
}

const meta = {
  title: 'Profile/Social stats',
  component: ProfileSocialStats,
  args: {
    followers: [collectors[0]],
    following: collectors,
    view: null,
    onToggle: fn(),
    viewerId: 'viewer',
    isOwnProfile: true,
    followForCollector: () => ({ following: true, onToggle: fn() }),
  },
  render: (args) => <SocialStatsPreview {...args} />,
} satisfies Meta<typeof ProfileSocialStats>

export default meta
type Story = StoryObj<typeof meta>

export const Followers: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await userEvent.click(canvas.getByRole('button', { name: '1 follower' }))
    const dialog = canvas.getByRole('dialog', { name: 'Connections' })
    const modal = within(dialog)
    await expect(modal.getByRole('link', { name: 'Sofia Melnyk' })).toBeVisible()
    const close = modal.getByRole('button', { name: 'Close' })
    await expect(close).toHaveFocus()
    await expect(close.querySelector('svg')).toBeInTheDocument()
    await expect(close.textContent).toBe('')
    const tabs = within(modal.getByRole('group', { name: 'Connection views' }))
    const following = tabs.getByRole('button', { name: 'Following', pressed: false })
    await userEvent.click(following)
    await expect(canvas.getByRole('dialog', { name: 'Connections' })).toBe(dialog)
    await expect(following).toHaveAttribute('aria-pressed', 'true')
    await expect(following).toHaveFocus()
    await expect(modal.getByRole('link', { name: 'Marko Lisovyi' })).toBeVisible()
    await userEvent.click(tabs.getByRole('button', { name: 'Followers', pressed: false }))
    await expect(canvas.getByRole('dialog', { name: 'Connections' })).toBe(dialog)
    await expect(modal.queryByRole('link', { name: 'Marko Lisovyi' })).toBeNull()
  },
}

export const Following: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const trigger = canvas.getByRole('button', { name: '2 following' })
    await userEvent.click(trigger)
    const dialog = within(canvas.getByRole('dialog', { name: 'Connections' }))
    await expect(dialog.getByRole('button', { name: 'Follow Marko Lisovyi', pressed: true })).toBeVisible()
    await userEvent.click(dialog.getByRole('button', { name: 'Close' }))
    await expect(trigger).toHaveFocus()
    await expect(trigger).toHaveAttribute('aria-expanded', 'false')
    await userEvent.click(trigger)
  },
}

export const LongList: Story = {
  args: {
    followers: Array.from({ length: 24 }, (_, index) => ({
      id: `collector-${index + 1}`,
      name: `Collector ${index + 1}`,
      avatarUrl: '',
    })),
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await userEvent.click(canvas.getByRole('button', { name: '24 followers' }))
    const list = canvas.getByRole('list', { name: 'Followers' })
    await expect(within(list).getAllByRole('listitem')).toHaveLength(24)
  },
}

export const Empty: Story = {
  args: { followers: [], following: [] },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await userEvent.click(canvas.getByRole('button', { name: '0 following' }))
    const dialog = within(canvas.getByRole('dialog', { name: 'Connections' }))
    await expect(dialog.getByText('Not following anyone yet')).toBeVisible()
    await expect(dialog.getByRole('link', { name: 'Find collectors' })).toBeVisible()
  },
}
