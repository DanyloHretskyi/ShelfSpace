import { useSearchParams } from 'react-router-dom'

export type ProfileView = 'shelves' | 'items' | 'followers' | 'following'

export function useProfileView() {
  const [params, setParams] = useSearchParams()
  const tab = params.get('tab')
  const view: ProfileView =
    tab === 'items' || tab === 'followers' || tab === 'following' ? tab : 'shelves'
  const setView = (tab: ProfileView) => setParams({ tab }, { replace: true })

  return { view, setView }
}
