export const SESSION_KEY = 'shelfspace_session_v1'

export interface SessionStore {
  get(): string | null
  set(userId: string | null): void
}

export function memorySession(): SessionStore {
  let activeUser: string | null = null
  return {
    get: () => activeUser,
    set: (userId) => { activeUser = userId },
  }
}

export const browserSession: SessionStore = {
  get: () => localStorage.getItem(SESSION_KEY),
  set: (userId) => {
    if (userId === null) localStorage.removeItem(SESSION_KEY)
    else localStorage.setItem(SESSION_KEY, userId)
  },
}
