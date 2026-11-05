import type { Meta, StoryObj } from '@storybook/react'
import { Text } from './Text'
const meta = {
  title: 'UI/Text',
  component: Text,
  tags: ['autodocs'],
  args: { children: 'Every object has a story.' },
} satisfies Meta<typeof Text>
export default meta
type Story = StoryObj<typeof meta>
export const Body: Story = {}
export const Heading: Story = { args: { variant: 'h1' } }
export const MutedCaption: Story = { args: { variant: 'caption', muted: true } }
