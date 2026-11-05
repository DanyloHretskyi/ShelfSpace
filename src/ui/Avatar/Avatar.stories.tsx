import type { Meta, StoryObj } from '@storybook/react'
import { Avatar } from './Avatar'
const meta = {
  title: 'UI/Avatar',
  component: Avatar,
  tags: ['autodocs'],
  args: { name: 'Viktor Shchur', size: 80 },
} satisfies Meta<typeof Avatar>
export default meta
type Story = StoryObj<typeof meta>
export const Initials: Story = {}
export const Image: Story = { args: { src: '/images/forest.svg' } }
export const BrokenImageFallback: Story = {
  args: { src: '/images/missing.png' },
}
