import { useId, useLayoutEffect, useRef, useState } from 'react'
import type { KeyboardEvent } from 'react'
import { CATEGORIES, CATEGORY_GROUPS } from '../../domain/categories'
import { Field } from '../Input/Input'

export function CategorySelect({ label, value, onChange, error, disabled, required }: {
  label: string
  value: string
  onChange: (value: string) => void
  error?: string
  disabled?: boolean
  required?: boolean
}) {
  const id = useId()
  const listId = `${id}-options`
  const [query, setQuery] = useState<string | null>(null)
  const [activeIndex, setActiveIndex] = useState(-1)
  const menu = useRef<HTMLDivElement>(null)
  const activeOption = useRef<HTMLDivElement>(null)
  const open = query !== null && !disabled
  const term = query?.trim().toLowerCase() ?? ''
  const allLabel = 'All categories'
  const options = (required ? CATEGORIES : ['', ...CATEGORIES]).filter((category) =>
    (category || allLabel).toLowerCase().includes(term),
  )
  const optionId = (index: number) => `${listId}-${index}`

  useLayoutEffect(() => {
    const popup = menu.current
    const option = activeOption.current
    if (!popup || !option) return
    const top = option.offsetTop
    const bottom = top + option.offsetHeight
    if (top < popup.scrollTop) popup.scrollTop = top
    else if (bottom > popup.scrollTop + popup.clientHeight) popup.scrollTop = bottom - popup.clientHeight
  }, [query, activeIndex])

  function close() {
    setQuery(null)
    setActiveIndex(-1)
  }

  function select(category: string) {
    onChange(category)
    close()
  }

  function handleKey(event: KeyboardEvent<HTMLInputElement>) {
    if (event.nativeEvent.isComposing) return

    switch (event.key) {
      case 'ArrowDown':
      case 'ArrowUp': {
        event.preventDefault()
        const down = event.key === 'ArrowDown'
        if (!open) setQuery('')
        if (options.length) {
          setActiveIndex((index) => index < 0
            ? (down ? 0 : options.length - 1)
            : Math.min(options.length - 1, Math.max(0, index + (down ? 1 : -1))))
        }
        break
      }
      case 'Enter':
        event.preventDefault()
        if (!open) setQuery('')
        else if (activeIndex >= 0 && activeIndex < options.length) select(options[activeIndex])
        break
      case 'Escape':
        if (open) {
          event.preventDefault()
          close()
        }
        break
    }
  }

  function renderOption(category: string) {
    const index = options.indexOf(category)
    const active = index === activeIndex
    return (
      <div
        key={category}
        id={optionId(index)}
        role="option"
        aria-selected={category === value}
        data-active={active || undefined}
        className="category-select-option"
        ref={active ? activeOption : undefined}
        onMouseDown={(event) => event.preventDefault()}
        onClick={() => select(category)}
      >
        {category || allLabel}
      </div>
    )
  }

  return (
    <Field {...{ id, label, error }}>
      <div className="category-select">
        <input
          id={id}
          className="control"
          role="combobox"
          autoComplete="off"
          aria-autocomplete="list"
          aria-expanded={open}
          aria-controls={open ? listId : undefined}
          aria-activedescendant={open && activeIndex >= 0 && activeIndex < options.length
            ? optionId(activeIndex)
            : undefined}
          aria-required={required}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-error` : undefined}
          disabled={disabled}
          value={open ? query : (value || (required ? '' : allLabel))}
          placeholder={open ? 'Search categories…' : 'Select a category'}
          onFocus={(event) => event.currentTarget.select()}
          onClick={() => { if (!open) setQuery('') }}
          onChange={(event) => {
            setQuery(event.target.value)
            setActiveIndex(0)
          }}
          onKeyDown={handleKey}
          onBlur={close}
        />
        {open && (
          <div className="category-select-menu" ref={menu}>
            <div id={listId} role="listbox" aria-label={label}>
              {term
                ? options.map(renderOption)
                : <>
                    {!required && renderOption('')}
                    {CATEGORY_GROUPS.map(({ label: group, options }, index) => {
                      const headingId = `${listId}-group-${index}`
                      return (
                        <div key={group} role="group" aria-labelledby={headingId}>
                          <div id={headingId} className="category-select-group" role="presentation">{group}</div>
                          {options.map(renderOption)}
                        </div>
                      )
                    })}
                  </>}
            </div>
            {!options.length && <div className="category-select-group" role="status">No categories found</div>}
          </div>
        )}
      </div>
    </Field>
  )
}
