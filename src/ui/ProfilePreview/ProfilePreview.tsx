import { Link } from 'react-router-dom'
import { Avatar } from '../Avatar/Avatar'
import { Text } from '../Text/Text'
export function ProfilePreview({
  name,
  avatarUrl,
  caption,
  to,
  large = false,
}: {
  name: string
  avatarUrl?: string
  caption?: string
  to?: string
  large?: boolean
}) {
  const content = (
    <>
      <Avatar name={name} src={avatarUrl} size={large ? 80 : 40} />
      <div className="stack-small">
        <Text variant={large ? 'h2' : 'h3'}>{name}</Text>
        {caption && (
          <Text variant="caption" muted>
            {caption}
          </Text>
        )}
      </div>
    </>
  )
  return to ? (
    <Link
      to={to}
      className="profile-preview"
      aria-label={`${name}${caption ? `, ${caption}` : ''}`}
    >
      {content}
    </Link>
  ) : (
    <div className="profile-preview">{content}</div>
  )
}
