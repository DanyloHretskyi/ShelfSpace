import { Select } from '../Input/Input'
import { sortLabels } from './sortLabels'
import type { SortOrder } from './sortLabels'
export type { SortOrder } from './sortLabels'

export function SortSelect({ subject, orders, value, onChange }: {
  subject: string
  orders: readonly SortOrder[]
  value: SortOrder
  onChange: (order: SortOrder) => void
}) {
  return (
    <div className="sort-select">
      <Select
        label="Sort"
        aria-label={`Sort ${subject}`}
        value={value}
        onChange={(event) => {
          const order = orders.find((option) => option === event.target.value)
          if (order) onChange(order)
        }}
      >
        {orders.map((order) => <option key={order} value={order}>{sortLabels[order]}</option>)}
      </Select>
    </div>
  )
}
