import type { Meta, StoryObj } from '@storybook/react'
import { expect, userEvent, within } from '@storybook/test'
import { InlineCreate } from './InlineCreate'

const createShelfLabel = '+ Create new shelf'

const meta = {
  title: 'UI/InlineCreate',
  component: InlineCreate,
  tags: ['autodocs'],
  args: {
    label: createShelfLabel,
    fields: [
      { key: 'title', label: 'Shelf name', required: true, maxLength: 80 },
      { key: 'description', label: 'Description', maxLength: 500 },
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
      within(canvasElement).getByRole('button', { name: createShelfLabel }),
    )
  },
}
export const ValidationError: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await userEvent.click(
      canvas.getByRole('button', { name: createShelfLabel }),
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
      throw new Error('You already have a shelf with this name.')
    },
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await userEvent.click(
      canvas.getByRole('button', { name: createShelfLabel }),
    )
    await userEvent.type(canvas.getByLabelText('Shelf name *'), 'Favorites')
    await userEvent.click(canvas.getByRole('button', { name: 'Create' }))
    await expect(canvas.getByRole('alert')).toHaveTextContent('already have')
  },
}
export const Success: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await userEvent.click(
      canvas.getByRole('button', { name: createShelfLabel }),
    )
    await userEvent.type(canvas.getByLabelText('Shelf name *'), 'Books')
    await userEvent.click(canvas.getByRole('button', { name: 'Create' }))
    await expect(
      canvas.getByRole('button', { name: createShelfLabel }),
    ).toHaveAttribute('aria-expanded', 'false')
  },
}
export const Loading: Story = {
  args: { onCreate: () => new Promise(() => {}) },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await userEvent.click(
      canvas.getByRole('button', { name: createShelfLabel }),
    )
    await userEvent.type(canvas.getByLabelText('Shelf name *'), 'Books')
    await userEvent.click(canvas.getByRole('button', { name: 'Create' }))
    await expect(
      canvas.getByRole('button', { name: 'Creating…' }),
    ).toBeDisabled()
  },
}
export const Disabled: Story = { args: { disabled: true } }
