import { Link } from 'react-router-dom'

export function Breadcrumbs({
  ancestors,
  current,
}: {
  ancestors: { label: string; to: string }[]
  current: string
}) {
  return (
    <nav aria-label="Breadcrumb">
      <ol className="breadcrumbs" role="list">
        {ancestors.map(({ label, to }, index) => (
          <li key={to}>
            {index > 0 && <span aria-hidden="true">/</span>}
            <Link to={to}>{label}</Link>
          </li>
        ))}
        <li>
          {ancestors.length > 0 && <span aria-hidden="true">/</span>}
          <span aria-current="page">{current}</span>
        </li>
      </ol>
    </nav>
  )
}
