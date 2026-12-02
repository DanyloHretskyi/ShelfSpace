import type { Meta, StoryObj } from '@storybook/react'
import { expect, userEvent, within } from '@storybook/test'
import { useState } from 'react'
import { Button } from '../Button/Button'
import { Toast } from './Toast'
import type { ToastProps } from './Toast'

function ToastPreview({ message, tone }: Omit<ToastProps, 'expiresAt'>) {
  const [expiresAt, setExpiresAt] = useState(0)
  return (
    <>
      <Button onClick={() => setExpiresAt(Date.now() + 3000)}>
        Show notification
      </Button>
      <Toast message={message} tone={tone} expiresAt={expiresAt} />
    </>
  )
}

const meta = {
  title: 'UI/Toast',
  component: Toast,
  tags: ['autodocs'],
  args: {
    message: 'Changes canceled. No item was saved.',
    tone: 'neutral',
    expiresAt: 0,
  },
  argTypes: { expiresAt: { control: false } },
  render: ({ message, tone }) => <ToastPreview message={message} tone={tone} />,
} satisfies Meta<typeof Toast>

export default meta
type Story = StoryObj<typeof meta>

export const Neutral: Story = {}

export const Error: Story = {
  args: { message: 'Could not reorder this item.', tone: 'error' },
}

export const Success: Story = {
  args: { message: 'Item added to the shelf.', tone: 'success' },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await userEvent.click(canvas.getByRole('button', { name: 'Show notification' }))
    await expect(canvas.getByRole('status')).toHaveClass('toast-success')
    await expect(canvas.getByText('Item added to the shelf.')).toBeVisible()
  },
}
