import type { Meta, StoryObj } from '@storybook/react'
import { Spinner } from './Spinner'
const meta = {
  title: 'UI/Spinner',
  component: Spinner,
  tags: ['autodocs'],
} satisfies Meta<typeof Spinner>
export default meta
export const Loading: StoryObj<typeof meta> = {}
