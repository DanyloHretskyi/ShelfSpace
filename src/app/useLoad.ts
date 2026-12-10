import { useCallback, useEffect, useRef, useState } from 'react'
export function useLoad<T>(key: string, loader: () => Promise<T>) {
  const loaderRef = useRef(loader)
  loaderRef.current = loader
  const requestRef = useRef<{ key: string }>(null)
  const [version, setVersion] = useState(0)
  const [state, setState] = useState<{
    key: string
    data?: T
    loading: boolean
    error: string
  }>({ key, loading: true, error: '' })
  useEffect(() => {
    const request = { key }
    requestRef.current = request
    setState((previous) => ({
      ...previous,
      key,
      loading: previous.key !== key || previous.data === undefined,
      error: '',
    }))
    loaderRef
      .current()
      .then((data) => {
        if (requestRef.current === request) setState({ key, data, loading: false, error: '' })
      })
      .catch((e) => {
        if (requestRef.current === request)
          setState({
            key,
            loading: false,
            error: e instanceof Error ? e.message : 'Could not load the data.',
          })
      })
    return () => {
      if (requestRef.current === request) requestRef.current = null
    }
  }, [key, version])
  const reload = useCallback(() => setVersion((v) => v + 1), [])
  const updateData = useCallback((update: (data: T) => T) => {
    // A result started before a successful write can contain stale data.
    if (requestRef.current?.key === key) requestRef.current = null
    setState((previous) => previous.key === key && previous.data !== undefined
      ? { key, data: update(previous.data), loading: false, error: '' }
      : previous)
  }, [key])
  return { ...state, loading: state.loading || state.key !== key, reload, updateData }
}
