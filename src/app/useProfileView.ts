import { useSearchParams } from 'react-router-dom'

export type ProfileView = 'shelves' | 'items' | 'saved' | 'followers' | 'following'

export function useProfileView(includeSaved = false) {
  const [params, setParams] = useSearchParams()
  const tab = params.get('tab')
  const view: ProfileView =
    tab === 'items' ||
    tab === 'followers' ||
    tab === 'following' ||
    (includeSaved && tab === 'saved')
      ? tab
      : 'shelves'
  const setView = (tab: ProfileView) => setParams({ tab }, { replace: true })

  return { view, setView }
}
