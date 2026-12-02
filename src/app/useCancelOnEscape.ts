import { useEffect } from 'react'

export function useCancelOnEscape(cancel: () => void, disabled: boolean) {
  useEffect(() => {
    if (disabled) return

    function onKeyDown(event: KeyboardEvent) {
      if (
        event.key !== 'Escape' ||
        event.defaultPrevented ||
        event.repeat ||
        event.isComposing
      )
        return
      if (document.querySelector('dialog[open]')) return

      event.preventDefault()
      cancel()
    }

    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [cancel, disabled])
}
