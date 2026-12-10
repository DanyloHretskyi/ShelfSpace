const icons = {
  menu: <path d="M4 6h16M4 12h16M4 18h16" />,
  more: <path d="M5 12h.2m6.8 0h.2m6.8 0h.2" />,
  close: <path d="M6 6l12 12M18 6 6 18" />,
  sort: <path d="M7 20V4m-4 4 4-4 4 4m6-4v16m-4-4 4 4 4-4" />,
  reset: <path d="M4 11a8 8 0 1 1 2.3 6.7M4 5v6h6" />,
  bookmark: <path d="M6 3h12v18l-6-4-6 4V3Z" />,
  comment: <path d="M20 16a2 2 0 0 1-2 2H9l-5 4V6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2Z" />,
  heart: <path d="M20.8 8.6c0 3.4-3.1 6.1-8.8 10.4-5.7-4.3-8.8-7-8.8-10.4a4.5 4.5 0 0 1 8.8-1 4.5 4.5 0 0 1 8.8 1Z" />,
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
  'user-plus': (
    <>
      <circle cx="9" cy="7" r="3.5" />
      <path d="M3 20v-1.5A4.5 4.5 0 0 1 7.5 14h3a4.5 4.5 0 0 1 4.5 4.5V20m4-12v6m-3-3h6" />
    </>
  ),
  'user-minus': (
    <>
      <circle cx="9" cy="7" r="3.5" />
      <path d="M3 20v-1.5A4.5 4.5 0 0 1 7.5 14h3a4.5 4.5 0 0 1 4.5 4.5V20m1-9h6" />
    </>
  ),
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
