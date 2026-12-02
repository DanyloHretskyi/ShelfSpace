export function Icon({
  name,
  filled = false,
}: {
  name: 'bookmark' | 'logout' | 'search'
  filled?: boolean
}) {
  return (
    <svg
      className="icon"
      viewBox="0 0 24 24"
      fill={name === 'bookmark' && filled ? 'currentColor' : 'none'}
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {name === 'bookmark' ? (
        <path d="M6 3h12v18l-6-4-6 4V3Z" />
      ) : name === 'logout' ? (
        <>
          <path d="M10 4H4v16h6M14 8l4 4-4 4M8 12h12" />
        </>
      ) : (
        <>
          <circle cx="10.5" cy="10.5" r="6.5" />
          <path d="m16 16 5 5" />
        </>
      )}
    </svg>
  )
}
