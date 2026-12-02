import { useEffect, useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react'
import { expect, userEvent, waitFor, within } from '@storybook/test'
import { ImagePicker } from './ImagePicker'
import { sampleImageBase64 } from '../../stories/fixtures'
const meta = {
  title: 'UI/ImagePicker',
  component: ImagePicker,
  tags: ['autodocs'],
  args: { value: '', onChange: () => {} },
  render: function Render(args) {
    const [value, setValue] = useState(args.value)
    return <ImagePicker {...args} value={value} onChange={setValue} />
  },
} satisfies Meta<typeof ImagePicker>
export default meta
type Story = StoryObj<typeof meta>
export const Empty: Story = {}
export const UrlPreview: Story = { args: { value: '/images/books.svg' } }
export const AvatarPreview: Story = {
  args: {
    value: '/images/forest.svg',
    avatarName: 'Viktor Shchur',
    label: 'Avatar (optional)',
  },
}
export const Error: Story = {
  args: { error: 'Upload an image or enter an image URL.' },
}
export const Disabled: Story = {
  args: { value: '/images/books.svg', disabled: true },
}
export const UploadedImage: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const bytes = Uint8Array.from(atob(sampleImageBase64), (character) =>
      character.charCodeAt(0),
    )
    await userEvent.upload(
      canvas.getByLabelText('Choose image file'),
      new File([bytes], 'sample.png', { type: 'image/png' }),
    )
    await waitFor(() =>
      expect(canvas.getByAltText('Item image preview')).toHaveAttribute(
        'src',
        expect.stringContaining('data:image/png;base64,'),
      ),
    )
    await expect(canvas.queryByLabelText('Image URL')).not.toBeInTheDocument()
  },
}
export const RestoredUpload: Story = {
  render: function Render(args) {
    const [value, setValue] = useState<string | null>(null)
    useEffect(() => {
      const bytes = Uint8Array.from(atob(sampleImageBase64), (character) => character.charCodeAt(0))
      const url = URL.createObjectURL(new Blob([bytes], { type: 'image/png' }))
      setValue(url)
      return () => URL.revokeObjectURL(url)
    }, [])
    return <>{value !== null && <ImagePicker {...args} value={value} onChange={setValue} />}</>
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await expect(canvas.getByRole('button', { name: 'Upload image', pressed: true })).toBeVisible()
    await expect(canvas.getByAltText('Item image preview')).toHaveAttribute('src', expect.stringMatching(/^blob:/))
  },
}
export const InvalidUpload: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await userEvent.upload(
      canvas.getByLabelText('Choose image file'),
      new File([new Uint8Array(5 * 1024 * 1024 + 1)], 'oversized.png', {
        type: 'image/png',
      }),
    )
    await expect(
      canvas.getByText('Choose a JPG, PNG, or WebP image up to 5 MB.'),
    ).toBeVisible()
  },
}
