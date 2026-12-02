const icons = {
  bookmark: <path d="M6 3h12v18l-6-4-6 4V3Z" />,
  logout: (
    <>
      <path d="M10 4H4v16h6M14 8l4 4-4 4M8 12h12" />
    </>
  ),
  search: (
    <>
      <circle cx="10.5" cy="10.5" r="6.5" />
      <path d="m16 16 5 5" />
    </>
  ),
  edit: <path d="M4 20l5-1L20 8l-4-4L5 15l-1 5ZM14 6l4 4" />,
  trash: <path d="M4 7h16M9 7V4h6v3m3 0-1 13H7L6 7m4 4v5m4-5v5" />,
}

export function Icon({
  name,
  filled = false,
}: {
  name: keyof typeof icons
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
      {icons[name]}
    </svg>
  )
}
