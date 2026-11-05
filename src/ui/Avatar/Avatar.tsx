import { useState } from 'react'
export function Avatar({
  name,
  src,
  size = 48,
}: {
  name: string
  src?: string
  size?: number
}) {
  const [failed, setFailed] = useState<string>()
  return (
    <span
      className="avatar"
      style={{ width: size, height: size }}
      role="img"
      aria-label={name}
    >
      {src && failed !== src ? (
        <img src={src} alt="" onError={() => setFailed(src)} />
      ) : (
        name
          .split(' ')
          .map((n) => n[0])
          .slice(0, 2)
          .join('')
      )}
    </span>
  )
}
