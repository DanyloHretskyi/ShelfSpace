import type { Meta, StoryObj } from '@storybook/react'
import { expect, fn, within } from '@storybook/test'
import { Navigation } from './Navigation'
const meta = {
  title: 'UI/Navigation',
  component: Navigation,
  tags: ['autodocs'],
  args: { authenticated: true, onLogout: fn() },
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof Navigation>
export default meta
type Story = StoryObj<typeof meta>
export const LoggedIn: Story = {
  play: async ({ canvasElement }) => {
    await expect(
      within(canvasElement).getByRole('link', { name: 'ShelfSpace' }),
    ).toHaveAttribute('href', '/explore')
  },
}
export const LoggedOut: Story = { args: { authenticated: false } }
export const ActiveItem: Story = {
  parameters: { route: '/profile' },
  play: async ({ canvasElement }) => {
    const link = within(canvasElement).getByRole('link', { name: 'Profile' })
    await expect(link).toHaveAttribute('aria-current', 'page')
  },
}
