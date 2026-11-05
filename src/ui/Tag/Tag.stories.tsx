import type { Meta, StoryObj } from '@storybook/react'
import { Tag } from './Tag'
const meta = {
  title: 'UI/Tag',
  component: Tag,
  tags: ['autodocs'],
  args: { children: 'Memorabilia' },
} satisfies Meta<typeof Tag>
export default meta
export const Default: StoryObj<typeof meta> = {}
