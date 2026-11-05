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
}: {
  user: User
  shelfCount: number
  itemCount: number
  action?: ReactNode
}) {
  return (
    <div className="profile-header">
      <Avatar name={user.name} src={user.avatarUrl} size={104} />
      <div className="stack">
        <div className="profile-name row">
          <Text variant="h1">{user.name}</Text>
          {action}
        </div>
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
        <Text>{user.bio || 'A new collection begins here.'}</Text>
        <div className="row">
          {user.interests.map((interest) => (
            <Tag key={interest}>{interest}</Tag>
          ))}
        </div>
      </div>
    </div>
  )
}
