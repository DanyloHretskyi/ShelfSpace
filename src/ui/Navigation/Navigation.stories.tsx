import type { Meta, StoryObj } from '@storybook/react'
import { expect, fn, userEvent, within } from '@storybook/test'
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
    const brand = within(canvasElement).getByRole('link', { name: 'ShelfSpace' })
    await expect(brand).toHaveAttribute('href', '/explore')
    await expect(brand.querySelector('img')).toHaveAttribute('src', '/images/shelfspace-mark.webp')
    await expect(brand.querySelector('img')).toHaveAttribute('alt', '')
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
export const Mobile: Story = {
  parameters: { viewport: { defaultViewport: 'mobile1' } },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const menu = canvas.getByRole('button', { name: 'Menu' })

    await expect(menu).toHaveAttribute('aria-expanded', 'false')
    await userEvent.click(menu)
    await expect(menu).toHaveAttribute('aria-expanded', 'true')
    await expect(canvas.getByRole('link', { name: 'Search' })).toBeVisible()
    await expect(canvas.getByRole('link', { name: 'Profile' })).toBeVisible()
    await userEvent.keyboard('{Escape}')
    await expect(menu).toHaveAttribute('aria-expanded', 'false')
    await expect(menu).toHaveFocus()

    await userEvent.click(menu)
    await userEvent.click(canvas.getByRole('link', { name: 'Profile' }))
    await expect(menu).toHaveAttribute('aria-expanded', 'false')
  },
}
