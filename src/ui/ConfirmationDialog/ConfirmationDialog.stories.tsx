import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react'
import { Button } from '../Button/Button'
import { ConfirmationDialog, type ConfirmationDialogProps } from './ConfirmationDialog'

function ConfirmationPreview(props: ConfirmationDialogProps) {
  const [open, setOpen] = useState(false)
  const close = () => setOpen(false)
  return (
    <>
      <Button onClick={() => setOpen(true)}>Open confirmation</Button>
      {open && <ConfirmationDialog {...props} onCancel={close} onConfirmed={close} />}
    </>
  )
}

const meta = {
  title: 'UI/ConfirmationDialog',
  component: ConfirmationDialog,
  args: {
    title: 'Unfollow Sofia Melnyk?',
    description: 'They will be removed from your Following list.',
    confirmLabel: 'Unfollow',
    busyLabel: 'Unfollowing…',
    errorMessage: 'Could not unfollow this collector. Try again.',
    onConfirm: async () => {},
    onConfirmed: () => {},
    onCancel: () => {},
  },
  render: (args) => <ConfirmationPreview {...args} />,
} satisfies Meta<typeof ConfirmationDialog>

export default meta
export const Unfollow: StoryObj<typeof meta> = {}
