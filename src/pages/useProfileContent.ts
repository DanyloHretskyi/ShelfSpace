import { useState } from 'react'
import type { ProfileView } from '../app/useProfileView'

export type ProfileConnectionView = 'followers' | 'following'
export type ProfileContentView = Exclude<ProfileView, ProfileConnectionView>

export function useProfileContent(view: ProfileView, setView: (view: ProfileView) => void) {
  const [lastContentView, setLastContentView] = useState<ProfileContentView>('shelves')
  const showingConnections = view === 'followers' || view === 'following'
  const connectionView = showingConnections ? view : null
  const contentView = showingConnections ? lastContentView : view

  function toggleConnections(nextView: ProfileConnectionView) {
    setLastContentView(contentView)
    setView(view === nextView ? contentView : nextView)
  }

  return { contentView, connectionView, toggleConnections }
}
