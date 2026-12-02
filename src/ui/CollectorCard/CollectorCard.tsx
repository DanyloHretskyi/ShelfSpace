import { Button } from '../Button/Button'
import { Icon } from '../Icon/Icon'
import { ProfilePreview } from '../ProfilePreview/ProfilePreview'

export interface CollectorFollowAction {
  following: boolean
  busy?: boolean
  onToggle: () => void
}

export function CollectorCard({
  name,
  avatarUrl,
  caption,
  to,
  follow,
}: {
  name: string
  avatarUrl?: string
  caption?: string
  to: string
  follow?: CollectorFollowAction
}) {
  return (
    <div className="panel collector-card">
      <ProfilePreview
        name={name}
        avatarUrl={avatarUrl}
        caption={caption}
        to={to}
      />
      {follow && (
        <Button
          variant="secondary"
          aria-label={`Follow ${name}`}
          aria-pressed={follow.following}
          aria-disabled={follow.busy || undefined}
          title={follow.following ? 'Unfollow' : 'Follow'}
          onClick={follow.busy ? undefined : follow.onToggle}
        >
          <Icon name={follow.following ? 'user-minus' : 'user-plus'} />
        </Button>
      )}
    </div>
  )
}
