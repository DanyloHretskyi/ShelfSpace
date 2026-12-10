import type { Meta, StoryObj } from '@storybook/react'
import { expect, fn, userEvent, within } from '@storybook/test'
import { Button, ButtonLink } from './Button'
const meta = {
  title: 'UI/Button',
  component: Button,
  tags: ['autodocs'],
  args: { children: 'Add item', onClick: fn() },
  parameters: {
    docs: {
      description: {
        component:
          'Hover and active use CSS :hover / :active. Move the pointer over the canvas button, hold it down, and use Tab to check keyboard focus. Disabled never receives hover styling.',
      },
    },
  },
} satisfies Meta<typeof Button>
export default meta
type Story = StoryObj<typeof meta>
export const Primary: Story = {
  play: async ({ canvasElement, args }) => {
    await userEvent.click(within(canvasElement).getByRole('button'))
    await expect(args.onClick).toHaveBeenCalled()
  },
}
export const Secondary: Story = { args: { variant: 'secondary' } }
export const Ghost: Story = { args: { variant: 'ghost' } }
export const Disabled: Story = {
  args: { disabled: true },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole('button')).toBeDisabled()
  },
}
export const Loading: Story = {
  args: { disabled: true, children: 'Saving…', 'aria-busy': true },
}
export const SaveChanges: Story = {
  render: () => (
    <div className="form-actions">
      <Button type="submit">Save changes</Button>
      <Button variant="secondary">Cancel</Button>
    </div>
  ),
}
export const Link: Story = {
  render: () => <ButtonLink to="/profile">View profile</ButtonLink>,
}
export const Focus: Story = {
  play: async ({ canvasElement }) => {
    const button = within(canvasElement).getByRole('button')
    button.focus()
    await expect(button).toHaveFocus()
  },
}
