import type { Meta, StoryObj } from '@storybook/react'
import { expect, userEvent, within } from '@storybook/test'
import { InlineCreate } from './InlineCreate'
const meta = {
  title: 'UI/InlineCreate',
  component: InlineCreate,
  tags: ['autodocs'],
  args: {
    label: '+ Add new position',
    fields: [
      { key: 'code', label: 'Short code', required: true, maxLength: 12 },
      { key: 'label', label: 'Label (optional)' },
    ],
    onCreate: async () => {},
  },
} satisfies Meta<typeof InlineCreate>
export default meta
type Story = StoryObj<typeof meta>
export const Default: Story = {}
export const Expanded: Story = {
  play: async ({ canvasElement }) => {
    await userEvent.click(
      within(canvasElement).getByRole('button', { name: '+ Add new position' }),
    )
  },
}
export const ValidationError: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await userEvent.click(
      canvas.getByRole('button', { name: '+ Add new position' }),
    )
    await userEvent.click(canvas.getByRole('button', { name: 'Create' }))
    await expect(canvas.getByRole('alert')).toHaveTextContent(
      'Complete the required fields.',
    )
  },
}
export const ServiceError: Story = {
  args: {
    onCreate: async () => {
      throw new Error('This shelf already has that position code.')
    },
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await userEvent.click(
      canvas.getByRole('button', { name: '+ Add new position' }),
    )
    await userEvent.type(canvas.getByLabelText('Short code *'), 'A1')
    await userEvent.click(canvas.getByRole('button', { name: 'Create' }))
    await expect(canvas.getByRole('alert')).toHaveTextContent('already has')
  },
}
export const Success: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await userEvent.click(
      canvas.getByRole('button', { name: '+ Add new position' }),
    )
    await userEvent.type(canvas.getByLabelText('Short code *'), 'B2')
    await userEvent.click(canvas.getByRole('button', { name: 'Create' }))
    await expect(
      canvas.getByRole('button', { name: '+ Add new position' }),
    ).toHaveAttribute('aria-expanded', 'false')
  },
}
export const Loading: Story = {
  args: { onCreate: () => new Promise(() => {}) },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await userEvent.click(
      canvas.getByRole('button', { name: '+ Add new position' }),
    )
    await userEvent.type(canvas.getByLabelText('Short code *'), 'B2')
    await userEvent.click(canvas.getByRole('button', { name: 'Create' }))
    await expect(
      canvas.getByRole('button', { name: 'Creating…' }),
    ).toBeDisabled()
  },
}
export const Disabled: Story = { args: { disabled: true } }
