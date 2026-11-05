import { useCallback, useEffect, useRef, useState } from 'react'
export function useLoad<T>(key: string, loader: () => Promise<T>) {
  const loaderRef = useRef(loader)
  loaderRef.current = loader
  const [version, setVersion] = useState(0)
  const [state, setState] = useState<{
    key: string
    data?: T
    loading: boolean
    error: string
  }>({ key, loading: true, error: '' })
  useEffect(() => {
    let active = true
    setState((previous) => ({
      ...previous,
      key,
      loading: previous.key !== key || previous.data === undefined,
      error: '',
    }))
    loaderRef
      .current()
      .then((data) => {
        if (active) setState({ key, data, loading: false, error: '' })
      })
      .catch((e) => {
        if (active)
          setState({
            key,
            loading: false,
            error: e instanceof Error ? e.message : 'Could not load the data.',
          })
      })
    return () => {
      active = false
    }
  }, [key, version])
  const reload = useCallback(() => setVersion((v) => v + 1), [])
  return { ...state, loading: state.loading || state.key !== key, reload }
}
