import type { ReactNode } from 'react'
import type { User } from '../../domain/types'
import { Avatar } from '../Avatar/Avatar'
import { Tag } from '../Tag/Tag'
import { Text } from '../Text/Text'
export function ProfileHeader({
  user,
  shelfCount,
  itemCount,
  action,
  stats,
}: {
  user: User
  shelfCount: number
  itemCount: number
  action?: ReactNode
  stats?: ReactNode
}) {
  return (
    <div className="profile-header">
      <Avatar name={user.name} src={user.avatarUrl} size={64} />
      <div className="profile-name">
        <Text variant="h1">{user.name}</Text>
      </div>
      {action && <div className="profile-action">{action}</div>}
      <div className="profile-details stack-small">
        {stats ?? (
          <dl className="profile-stats">
            {[
              [shelfCount, 'shelves'],
              [itemCount, 'items'],
              [user.followerCount, 'followers'],
            ].map(([count, label]) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{count}</dd>
              </div>
            ))}
          </dl>
        )}
        {user.bio.trim() && <Text>{user.bio}</Text>}
        {user.interests.length > 0 && (
          <div className="profile-interests row">
            {user.interests.map((interest) => (
              <Tag key={interest}>{interest}</Tag>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
