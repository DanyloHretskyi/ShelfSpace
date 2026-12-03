import { useSearchParams } from 'react-router-dom'

export type ProfileView = 'shelves' | 'items' | 'saved'
export type ProfileConnectionView = 'followers' | 'following'

export function useProfileView(includeSaved = false) {
  const [params, setParams] = useSearchParams()
  const tab = params.get('tab')
  const contentView: ProfileView =
    tab === 'items' || (includeSaved && tab === 'saved') ? tab : 'shelves'
  const connectionParam = params.get('connections') ?? tab
  const connectionView: ProfileConnectionView | null =
    connectionParam === 'followers' || connectionParam === 'following'
      ? connectionParam
      : null

  function setView(view: ProfileView) {
    const next = new URLSearchParams(params)
    next.set('tab', view)
    setParams(next, { replace: true })
  }

  function toggleConnections(view: ProfileConnectionView) {
    const next = new URLSearchParams(params)
    if (tab === 'followers' || tab === 'following') next.delete('tab')
    if (view === connectionView) next.delete('connections')
    else next.set('connections', view)
    setParams(next, { replace: true, preventScrollReset: true })
  }

  return { contentView, setView, connectionView, toggleConnections }
}
