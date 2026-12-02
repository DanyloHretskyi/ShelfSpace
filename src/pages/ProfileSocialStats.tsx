import { useEffect, useId, useRef, useState } from 'react'
import type { ProfileConnectionView } from '../app/useProfileView'
import type { CollectorSummary } from '../services/types'
import { Button, ButtonLink, CollectorCard, EmptyState, Icon, Text } from '../ui'
import type { CollectorFollowAction } from '../ui/CollectorCard/CollectorCard'

type FollowForCollector = (
  collector: CollectorSummary,
  onUnfollowed?: () => void,
) => CollectorFollowAction | undefined

const connectionTitles = { followers: 'Followers', following: 'Following' }

export function ProfileSocialStats({
  followers,
  following,
  view,
  onToggle,
  viewerId,
  isOwnProfile = false,
  followForCollector,
}: {
  followers: CollectorSummary[]
  following: CollectorSummary[]
  view: ProfileConnectionView | null
  onToggle: (view: ProfileConnectionView) => void
  viewerId: string
  isOwnProfile?: boolean
  followForCollector: FollowForCollector
}) {
  const followersButton = useRef<HTMLButtonElement>(null)
  const followingButton = useRef<HTMLButtonElement>(null)

  return (
    <>
      <div className="profile-social-stats">
        <Button
          ref={followersButton}
          variant="ghost"
          aria-haspopup="dialog"
          aria-expanded={view === 'followers'}
          onClick={() => onToggle('followers')}
        >
          {followers.length} {followers.length === 1 ? 'follower' : 'followers'}
        </Button>
        <span aria-hidden="true">·</span>
        <Button
          ref={followingButton}
          variant="ghost"
          aria-haspopup="dialog"
          aria-expanded={view === 'following'}
          onClick={() => onToggle('following')}
        >
          {following.length} following
        </Button>
      </div>
      {view && (
        <ProfileConnectionsDialog
          key={view}
          initialView={view}
          followers={followers}
          following={following}
          viewerId={viewerId}
          isOwnProfile={isOwnProfile}
          followForCollector={followForCollector}
          onClose={() => {
            onToggle(view)
            const trigger = view === 'followers' ? followersButton : followingButton
            trigger.current?.focus({ preventScroll: true })
          }}
        />
      )}
    </>
  )
}

function ProfileConnectionsDialog({
  initialView,
  followers,
  following,
  viewerId,
  isOwnProfile,
  followForCollector,
  onClose,
}: {
  initialView: ProfileConnectionView
  followers: CollectorSummary[]
  following: CollectorSummary[]
  viewerId: string
  isOwnProfile: boolean
  followForCollector: FollowForCollector
  onClose: () => void
}) {
  const [view, setView] = useState(initialView)
  const listTitle = connectionTitles[view]
  const collectors = view === 'followers' ? followers : following
  const isOwnFollowing = isOwnProfile && view === 'following'
  const dialog = useRef<HTMLDialogElement>(null)
  const closeButton = useRef<HTMLButtonElement>(null)
  const titleId = useId()

  useEffect(() => {
    const element = dialog.current!
    element.showModal()
    closeButton.current?.focus({ preventScroll: true })
    return () => {
      if (element.open) element.close()
    }
  }, [])

  function dismiss() {
    dialog.current?.close()
    onClose()
  }

  return (
    <dialog
      ref={dialog}
      className="panel profile-connections-dialog"
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault()
        dismiss()
      }}
    >
      <header className="profile-connections-header">
        <Text variant="h2" id={titleId}>Connections</Text>
        <Button ref={closeButton} variant="secondary" aria-label="Close" onClick={dismiss}>
          <Icon name="close" />
        </Button>
      </header>
      <div className="profile-collection-tabs" role="group" aria-label="Connection views">
        {(['followers', 'following'] as const).map((tab) => (
          <Button key={tab} variant="ghost" aria-pressed={view === tab} onClick={() => setView(tab)}>
            {connectionTitles[tab]}
          </Button>
        ))}
      </div>
      {collectors.length ? (
        <ul key={view} className="profile-connections" role="list" aria-label={listTitle} tabIndex={0}>
          {collectors.map((collector) => (
            <li key={collector.id}>
              <CollectorCard
                name={collector.name}
                avatarUrl={collector.avatarUrl}
                to={collector.id === viewerId ? '/profile' : `/users/${encodeURIComponent(collector.id)}`}
                follow={followForCollector(
                  collector,
                  isOwnFollowing
                    ? () => closeButton.current?.focus({ preventScroll: true })
                    : undefined,
                )}
              />
            </li>
          ))}
        </ul>
      ) : (
        <EmptyState
          variant="compact"
          title={view === 'followers' ? 'No followers yet' : 'Not following anyone yet'}
          action={isOwnFollowing && <ButtonLink to="/explore" variant="secondary">Find collectors</ButtonLink>}
        />
      )}
    </dialog>
  )
}
