import type { Meta, StoryObj } from '@storybook/react'
import { StatusMessage } from './StatusMessage'
const meta = {
  title: 'UI/StatusMessage',
  component: StatusMessage,
  tags: ['autodocs'],
  args: { children: 'Item added to the shelf.' },
} satisfies Meta<typeof StatusMessage>
export default meta
type Story = StoryObj<typeof meta>
export const Success: Story = {}
export const Error: Story = {
  args: {
    tone: 'error',
    children: 'Authorization error. Check your email and password.',
  },
}
export const Warning: Story = {
  args: {
    tone: 'warning',
    children: 'Changes canceled. No item was saved.',
  },
}
