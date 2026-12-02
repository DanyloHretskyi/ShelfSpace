import { useState } from 'react'
import type { CollectorSummary } from '../services/types'
import type { CollectorFollowAction } from '../ui/CollectorCard/CollectorCard'
import type { ConfirmationDialogProps } from '../ui/ConfirmationDialog/ConfirmationDialog'
import { useApi, useSession, useToast } from './providers/contexts'

export function useFollowCollector(reload: () => void) {
  const api = useApi()
  const { user } = useSession()
  const showToast = useToast()
  const [updates, setUpdates] = useState<
    Record<string, { following?: boolean; busy: boolean }>
  >({})
  const [unfollow, setUnfollow] = useState<{
    collector: CollectorSummary
    onUnfollowed?: () => void
  }>()

  function complete(collector: CollectorSummary, following: boolean) {
    setUpdates((previous) => ({
      ...previous,
      [collector.id]: { following, busy: false },
    }))
    reload()
    showToast(
      following ? `Following ${collector.name}.` : `Unfollowed ${collector.name}.`,
      'success',
    )
  }

  async function follow(collector: CollectorSummary) {
    if (updates[collector.id]?.busy) return
    setUpdates((previous) => ({
      ...previous,
      [collector.id]: { ...previous[collector.id], busy: true },
    }))
    try {
      await api.setFollowing(collector.id, true)
    } catch (e) {
      setUpdates((previous) => ({
        ...previous,
        [collector.id]: { ...previous[collector.id], busy: false },
      }))
      showToast(
        e instanceof Error ? e.message : 'Could not update your subscription.',
        'error',
      )
      return
    }
    complete(collector, true)
  }

  function getFollowAction(
    collector: CollectorSummary,
    currentlyFollowing: boolean,
    onUnfollowed?: () => void,
  ): CollectorFollowAction | undefined {
    if (!user || collector.id === user.id) return

    const update = updates[collector.id]
    const following = update?.following ?? currentlyFollowing
    return {
      following,
      busy: update?.busy,
      onToggle: () => {
        if (following) setUnfollow({ collector, onUnfollowed })
        else void follow(collector)
      },
    }
  }

  const unfollowConfirmation: ConfirmationDialogProps | undefined = unfollow
    ? {
        title: `Unfollow ${unfollow.collector.name}?`,
        description: 'They will be removed from your Following list.',
        confirmLabel: 'Unfollow',
        busyLabel: 'Unfollowing…',
        errorMessage: 'Could not unfollow this collector. Try again.',
        onCancel: () => setUnfollow(undefined),
        onConfirm: () => api.setFollowing(unfollow.collector.id, false),
        onConfirmed: () => {
          setUnfollow(undefined)
          complete(unfollow.collector, false)
          unfollow.onUnfollowed?.()
        },
      }
    : undefined

  return { getFollowAction, unfollowConfirmation }
}
